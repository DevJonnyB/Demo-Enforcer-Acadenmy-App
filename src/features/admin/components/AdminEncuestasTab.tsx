import React, { useEffect, useMemo, useState } from 'react';
import { mongo } from '../../../lib/mongo';
import { motion } from 'framer-motion';
import { Download, RefreshCcw, Search, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface SurveyRow {
  id: string;
  user_id: string;
  folio: string;
  course_id: number | null;
  answers: number[] | any;
  comments: string | null;
  created_at: string;
}

interface SurveyCourseStat {
  course_id: number | null;
  responses_count: number;
  answers_count: number;
  average_score: number;
  last_response: string;
}

export const AdminEncuestasTab: React.FC = () => {
  const [rows, setRows] = useState<SurveyRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [course, setCourse] = useState<string>('');
  const [stats, setStats] = useState<SurveyCourseStat[]>([]);
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  // Fetch courses for title lookup
  const coursesQuery = useQuery({
    queryKey: ['admin', 'courses-for-surveys'],
    queryFn: async () => {
      const { data, error } = await mongo
        .from('courses')
        .select('id, titulo');
      if (error) throw error;
      return (data || []) as Array<{ id: string; titulo: string }>;
    },
  });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await mongo
        .from('payment_surveys')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setRows((data as any) || []);
      // Cargar stats globales (sin filtro de fecha) desde la vista agregada
      const { data: statsData, error: statsErr } = await mongo
        .from('v_payment_surveys_course_stats')
        .select('*')
        .order('course_id', { ascending: true });
      if (statsErr) throw statsErr;
      setStats((statsData as any) || []);
    } catch (e: any) {
      setError(e?.message || 'No se pudo cargar encuestas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return rows.filter(r => {
      const byFolio = q ? r.folio.toLowerCase().includes(q.toLowerCase()) : true;
      const byCourse = course ? String(r.course_id || '').includes(course) : true;
      return byFolio && byCourse;
    });
  }, [rows, q, course]);

  // Cálculo local de stats cuando hay filtro de fechas
  const parsedFrom = fromDate ? new Date(fromDate) : null;
  const parsedTo = toDate ? new Date(toDate) : null;

  const dateFilteredStats: SurveyCourseStat[] = useMemo(() => {
    if (!parsedFrom && !parsedTo) return [];
    const acc = new Map<string, { course_id: number | null; responses: number; sum: number; count: number; last: string }>();
    for (const r of rows) {
      const created = new Date(r.created_at);
      if (parsedFrom && created < parsedFrom) continue;
      if (parsedTo) {
        const toEnd = new Date(parsedTo);
        // incluir el día completo
        toEnd.setHours(23,59,59,999);
        if (created > toEnd) continue;
      }
      const key = String(r.course_id ?? 'null');
      const cur = acc.get(key) || { course_id: r.course_id ?? null, responses: 0, sum: 0, count: 0, last: '' };
      cur.responses += 1;
      if (Array.isArray(r.answers)) {
        for (const v of r.answers as any[]) {
          const n = Number(v);
          if (!Number.isNaN(n)) {
            cur.sum += n;
            cur.count += 1;
          }
        }
      }
      if (!cur.last || new Date(cur.last) < created) cur.last = r.created_at;
      acc.set(key, cur);
    }
    return Array.from(acc.values()).map(v => ({
      course_id: v.course_id,
      responses_count: v.responses,
      answers_count: v.count,
      average_score: v.count ? Number((v.sum / v.count).toFixed(2)) : 0,
      last_response: v.last || new Date(0).toISOString()
    }));
  }, [rows, parsedFrom, parsedTo]);

  const statsToShow = (parsedFrom || parsedTo) ? dateFilteredStats : stats;

  const avg = (ans: any): string => {
    const arr = Array.isArray(ans) ? ans : [];
    if (!arr.length) return '-';
    const s = arr.reduce((a: number, b: number) => a + (Number(b) || 0), 0);
    return (s / arr.length).toFixed(2);
  };

  const toCsv = () => {
    const headers = ['created_at','folio','course_id','course_title','avg','answers','comments'];
    const lines = [headers.join(',')];
    filtered.forEach(r => {
      const line = [
        new Date(r.created_at).toISOString(),
        JSON.stringify(r.folio),
        r.course_id ?? '',
        JSON.stringify(getCourseTitle(r.course_id)),
        avg(r.answers),
        JSON.stringify(r.answers),
        JSON.stringify(r.comments || '')
      ].join(',');
      lines.push(line);
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `encuestas_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getCourseTitle = (id: number | null) => {
    if (!id && id !== 0) return '—';
    const courses = coursesQuery.data || [];
    const c = courses.find((x) => Number(x.id) === Number(id));
    return c?.titulo || `Curso #${id}`;
  };

  const clearDates = () => { setFromDate(''); setToDate(''); };

  return (
    <div className="space-y-6">
      {/* Filtros de fecha para resumen */}
      <div className="flex flex-col md:flex-row md:items-end gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Desde</label>
          <input type="date" value={fromDate} onChange={(e)=> setFromDate(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark-800 text-dark-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Hasta</label>
          <input type="date" value={toDate} onChange={(e)=> setToDate(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark-800 text-dark-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent" />
        </div>
        {(fromDate || toDate) && (
          <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={clearDates} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-dark-700 text-dark-900 dark:text-white text-sm font-medium hover:bg-gray-200 dark:hover:bg-dark-600 transition">
            <X className="w-4 h-4" /> Limpiar rango
          </motion.button>
        )}
      </div>

      {/* Summary by course */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsToShow.map((s) => (
          <div key={String(s.course_id ?? 'null')} className="rounded-xl border border-gray-200 dark:border-dark-700 p-4 bg-white dark:bg-dark-800 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-dark-900 dark:text-white">{getCourseTitle(s.course_id)}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">ID: {s.course_id ?? '—'}</p>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(s.last_response).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Promedio</p>
                <p className="text-2xl font-bold text-[#E05A2A]">{Number(s.average_score).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Respuestas</p>
                <p className="text-lg font-semibold text-dark-900 dark:text-white">{s.responses_count}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input
            value={q}
            onChange={(e)=> setQ(e.target.value)}
            placeholder="Buscar por folio..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark-800 text-dark-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 text-sm focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
          />
        </div>
        <input
          value={course}
          onChange={(e)=> setCourse(e.target.value)}
          placeholder="Curso (ID)"
          className="w-full md:w-40 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark-800 text-dark-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 text-sm focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
        />
        <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={load} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-dark-700 text-dark-900 dark:text-white text-sm font-medium hover:bg-gray-200 dark:hover:bg-dark-600 transition">
          <RefreshCcw className="w-4 h-4" />
          Recargar
        </motion.button>
        <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={toCsv} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#E05A2A] text-white text-sm font-semibold hover:bg-[#E05A2A]/90 transition shadow-lg">
          <Download className="w-4 h-4" />
          Exportar CSV
        </motion.button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-700 shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-dark-900 dark:text-white">Fecha</th>
              <th className="text-left px-4 py-3 font-semibold text-dark-900 dark:text-white">Folio</th>
              <th className="text-left px-4 py-3 font-semibold text-dark-900 dark:text-white">Curso</th>
              <th className="text-left px-4 py-3 font-semibold text-dark-900 dark:text-white">Título</th>
              <th className="text-left px-4 py-3 font-semibold text-dark-900 dark:text-white">Promedio</th>
              <th className="text-left px-4 py-3 font-semibold text-dark-900 dark:text-white">Comentarios</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-dark-900">
            {loading ? (
              <tr><td className="px-4 py-6 text-center text-gray-600 dark:text-gray-400" colSpan={6}>Cargando…</td></tr>
            ) : filtered.length ? (
              filtered.map(r => (
                <tr key={r.id} className="border-t border-gray-100 dark:border-dark-800 hover:bg-gray-50 dark:hover:bg-dark-800/50 transition">
                  <td className="px-4 py-3 text-dark-900 dark:text-white">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-[#E05A2A] font-semibold">{r.folio}</td>
                  <td className="px-4 py-3 text-dark-900 dark:text-white">{r.course_id ?? '-'}</td>
                  <td className="px-4 py-3 text-dark-900 dark:text-white font-medium">{getCourseTitle(r.course_id)}</td>
                  <td className="px-4 py-3 text-dark-900 dark:text-white font-semibold">{avg(r.answers)}</td>
                  <td className="px-4 py-3 max-w-md truncate text-gray-700 dark:text-gray-300" title={r.comments || ''}>{r.comments || '-'}</td>
                </tr>
              ))
            ) : (
              <tr><td className="px-4 py-6 text-center text-gray-600 dark:text-gray-400" colSpan={6}>Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {error && <p className="text-red-600 dark:text-red-400 text-sm font-medium">{error}</p>}
      <p className="text-xs text-gray-600 dark:text-gray-400 italic">Nota: Los usuarios con rol admin verán todas las respuestas; el resto sólo las propias (RLS).</p>
    </div>
  );
};

export default AdminEncuestasTab;

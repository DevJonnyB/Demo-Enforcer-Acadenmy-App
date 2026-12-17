// ENFORCER ACADEMY - AdminOverview.tsx
// Dashboard Admin con estilo unificado de AboutUsPage

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Download, Calendar, ShieldCheck, FileCheck2,
  AlertTriangle, TrendingUp, X,
  Moon, Sun, Users, DollarSign
} from 'lucide-react';

// ====================================================================
// 🎨 PALETA UNIFICADA (de AboutUsPage)
// ====================================================================
const PALETTE = {
  orange: '#E05A2A',
  gold: '#FFD700',
  amber: '#FFB200',
};

type Density = 'comfortable' | 'compact';
type TabId = 'resumen' | 'progreso' | 'actividades' | 'certificaciones';

interface KPI {
  id: string;
  label: string;
  value: number;
  delta: number;
  trend: number[];
  icon: any;
  color: string;
}

// ====================================================================
// 🧩 SUB-COMPONENTES INTERNOS
// ====================================================================

const Chip: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
      active
        ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg'
        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
    }`}
  >
    {label}
  </button>
);

const Sparkline: React.FC<{ values: number[]; color?: string }> = ({ values, color = PALETTE.orange }) => {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * 136 + 2;
    const y = 38 - ((v - min) / (max - min || 1)) * 34 - 2;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width="140" height="40" viewBox="0 0 140 40" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="2" points={pts} />
    </svg>
  );
};

const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = 
  ({ children, className = '', onClick }) => (
  <motion.div
    whileHover={{ scale: onClick ? 1.02 : 1 }}
    className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${
      onClick ? 'cursor-pointer' : ''
    } ${className}`}
    onClick={onClick}
  >
    {children}
  </motion.div>
);

const TabButton: React.FC<{ id: TabId; label: string; active: boolean; onClick: () => void }> = 
  ({ label, active, onClick }) => (
  <button
    role="tab"
    aria-selected={active}
    onClick={onClick}
    className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
      active
        ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-md'
        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
    }`}
  >
    {label}
  </button>
);

const Drawer: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = 
  ({ isOpen, onClose, title, children }) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen && closeRef.current) {
      closeRef.current.focus();
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-2xl z-50 overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
                <button
                  ref={closeRef}
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  aria-label="Cerrar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// ====================================================================
// 🏠 COMPONENTE PRINCIPAL
// ====================================================================

const AdminOverview: React.FC = () => {
  // Removed unused prefersReducedMotion
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const [density, setDensity] = useState<Density>('comfortable');
  const [activeTab, setActiveTab] = useState<TabId>('resumen');
  const [search, setSearch] = useState('');
  const [empresaFilter, setEmpresaFilter] = useState(false);
  const [estadoFilter, setEstadoFilter] = useState(false);
  const [rangoFilter, setRangoFilter] = useState(false);
  const [drawer, setDrawer] = useState<{ type: string; data: any } | null>(null);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const kpis: KPI[] = [
    { id: '1', label: 'Sesiones Activas', value: 12, delta: 8.3, trend: [10, 11, 9, 12, 13, 12], icon: Calendar, color: PALETTE.orange },
    { id: '2', label: 'Certificaciones', value: 45, delta: 12.5, trend: [40, 42, 43, 44, 45, 46], icon: FileCheck2, color: PALETTE.gold },
    { id: '3', label: 'Alumnos Activos', value: 234, delta: -2.1, trend: [240, 238, 235, 234, 233, 234], icon: Users, color: PALETTE.amber },
    { id: '4', label: 'Ingresos MXN', value: 185000, delta: 15.3, trend: [150000, 160000, 170000, 175000, 180000, 185000], icon: DollarSign, color: PALETTE.orange },
    { id: '5', label: 'NPS Score', value: 92, delta: 5.2, trend: [85, 87, 89, 90, 91, 92], icon: TrendingUp, color: PALETTE.gold },
    { id: '6', label: 'Compliance %', value: 94, delta: 3.1, trend: [88, 90, 91, 92, 93, 94], icon: ShieldCheck, color: PALETTE.amber },
  ];

  const sessions = [
    { id: '1', date: '2025-10-22', course: 'NOM-009 Alturas', instructor: 'Ana Ríos', company: 'Ramsa Energy', capacity: { used: 16, total: 20 } },
    { id: '2', date: '2025-10-23', course: 'NOM-005 Químicos', instructor: 'Luis Castillo', company: 'Petro Norte', capacity: { used: 12, total: 18 } },
    { id: '3', date: '2025-10-25', course: 'Espacios Confinados', instructor: 'Jimena Lara', company: 'Torreon Offshore', capacity: { used: 20, total: 22 } },
  ];

  const instructors = [
    { id: '1', name: 'Ana Ríos', validUntil: '2026-01-10', nps: 92, available: true },
    { id: '2', name: 'Luis Castillo', validUntil: '2025-12-05', nps: 88, available: false },
    { id: '3', name: 'Jimena Lara', validUntil: '2026-03-18', nps: 95, available: true },
  ];

  const alerts = [
    { id: '1', title: 'DC-3 por vencer en 10 días', priority: 'Alta', date: '2025-10-28', company: 'Ramsa Energy' },
    { id: '2', title: 'Actualizar evidencia NOM-005', priority: 'Media', date: '2025-10-19', company: 'Petro Norte' },
    { id: '3', title: 'Auditoría STPS programada', priority: 'Alta', date: '2025-10-29', company: 'Torreon Offshore' },
  ];

  const compliance = [
    { id: '1', type: 'DC-3', company: 'Ramsa Energy', course: 'Espacios Confinados', status: 'pendiente', dueDate: '2025-10-28' },
    { id: '2', type: 'NOM', company: 'Petro Norte', course: 'NOM-005', status: 'activo', dueDate: '2025-11-10' },
    { id: '3', type: 'DC-3', company: 'Torreon Offshore', course: 'NOM-009', status: 'validado', dueDate: '2026-01-01' },
    { id: '4', type: 'NOM', company: 'Ramsa Energy', course: 'NOM-017 EPP', status: 'vencido', dueDate: '2025-10-01' },
  ];

  const handleKpiClick = (kpiId: string) => {
    if (kpiId === '1') setEmpresaFilter(!empresaFilter);
    if (kpiId === '4') setEstadoFilter(!estadoFilter);
    if (kpiId === '6') setRangoFilter(!rangoFilter);
  };

  const handleExportCSV = () => {
    const headers = ['Empresa', 'Curso', 'Estado', 'Vencimiento'];
    const rows = compliance.map(c => [c.company, c.course, c.status, c.dueDate]);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compliance_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const paddingClass = density === 'compact' ? 'p-3' : 'p-6';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 text-white py-6 px-4 shadow-lg">
        <div className="container mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-1">Dashboard Administrativo</h1>
              <p className="text-white/90 text-sm">Gestión integral de capacitación petrolera</p>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Toolbar */}
        <Card>
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex-1 w-full lg:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar cursos, empresas, instructores..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <Chip label="Empresa" active={empresaFilter} onClick={() => setEmpresaFilter(!empresaFilter)} />
              <Chip label="Estado" active={estadoFilter} onClick={() => setEstadoFilter(!estadoFilter)} />
              <Chip label="Rango 30d" active={rangoFilter} onClick={() => setRangoFilter(!rangoFilter)} />
              <button
                onClick={() => setDensity(density === 'compact' ? 'comfortable' : 'compact')}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                {density === 'compact' ? 'Compacta' : 'Confortable'}
              </button>
              <button
                onClick={handleExportCSV}
                className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label="Export CSV"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <Card>
          <div role="tablist" className="flex gap-2 overflow-x-auto pb-2">
            <TabButton id="resumen" label="Resumen" active={activeTab === 'resumen'} onClick={() => setActiveTab('resumen')} />
            <TabButton id="progreso" label="Progreso" active={activeTab === 'progreso'} onClick={() => setActiveTab('progreso')} />
            <TabButton id="actividades" label="Actividades" active={activeTab === 'actividades'} onClick={() => setActiveTab('actividades')} />
            <TabButton id="certificaciones" label="Certificaciones" active={activeTab === 'certificaciones'} onClick={() => setActiveTab('certificaciones')} />
          </div>
        </Card>

        {/* KPIs */}
        <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.id} onClick={() => handleKpiClick(kpi.id)}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{kpi.label}</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {kpi.label.includes('MXN') ? '$' + (kpi.value / 1000).toFixed(0) + 'k' : kpi.value}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30">
                    <Icon className="w-6 h-6" style={{ color: kpi.color }} />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${kpi.delta >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {kpi.delta >= 0 ? '+' : ''}{kpi.delta}%
                  </span>
                  <Sparkline values={kpi.trend} color={kpi.color} />
                </div>
                <div className="mt-2 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-600 to-amber-500 transition-all duration-500"
                    style={{ width: `${Math.min((kpi.value / 100) * 100, 100)}%` }}
                  />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Secciones */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Próximas Sesiones */}
          <Card>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              Próximas Sesiones
            </h3>
            <div className={`space-y-3 ${paddingClass}`}>
              {sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setDrawer({ type: 'session', data: s })}
                  className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{s.course}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{s.company}</p>
                    </div>
                    <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-600 text-xs rounded-full">
                      {s.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <span>{s.instructor}</span>
                    <span className="ml-auto">{s.capacity.used}/{s.capacity.total}</span>
                  </div>
                  <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-600 to-amber-500"
                      style={{ width: `${(s.capacity.used / s.capacity.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Instructores */}
          <Card>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              Disponibilidad de Instructores
            </h3>
            <div className={`grid grid-cols-1 gap-3 ${paddingClass}`}>
              {instructors.map((i) => (
                <div key={i.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-gray-900 dark:text-white">{i.name}</p>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      i.available
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-600'
                    }`}>
                      {i.available ? 'Disponible' : 'Ocupado'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>NPS: {i.nps}%</span>
                    <span>Vigencia: {i.validUntil}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Alertas */}
          <Card>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Centro de Alertas
            </h3>
            <div className={`space-y-3 ${paddingClass}`}>
              {alerts.map((a) => (
                <div
                  key={a.id}
                  onClick={() => setDrawer({ type: 'alert', data: a })}
                  className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      a.priority === 'Alta'
                        ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                        : a.priority === 'Media'
                        ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600'
                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                    }`}>
                      {a.priority}
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white">{a.title}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{a.company} • {a.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Compliance */}
          <Card>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Vigilancia de Cumplimiento
            </h3>
            <div className={`overflow-x-auto ${paddingClass}`}>
              <table className="w-full text-sm">
                <thead className="text-left text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="pb-2">Empresa</th>
                    <th className="pb-2">Curso</th>
                    <th className="pb-2">Estado</th>
                    <th className="pb-2">Vence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {compliance.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                      <td className="py-3 text-gray-900 dark:text-white">{c.company}</td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{c.course}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          c.status === 'validado'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
                            : c.status === 'activo'
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                            : c.status === 'vencido'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                            : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">{c.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      {/* Drawer */}
      {drawer && (
        <Drawer
          isOpen={!!drawer}
          onClose={() => setDrawer(null)}
          title={drawer.type === 'session' ? 'Detalles de Sesión' : 'Detalles de Alerta'}
        >
          {drawer.type === 'session' ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Curso</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{drawer.data.course}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Empresa</p>
                <p className="text-gray-900 dark:text-white">{drawer.data.company}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Instructor</p>
                <p className="text-gray-900 dark:text-white">{drawer.data.instructor}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Fecha</p>
                <p className="text-gray-900 dark:text-white">{drawer.data.date}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Capacidad</p>
                <p className="text-gray-900 dark:text-white">
                  {drawer.data.capacity.used} / {drawer.data.capacity.total}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Título</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{drawer.data.title}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Prioridad</p>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  drawer.data.priority === 'Alta'
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                    : drawer.data.priority === 'Media'
                    ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600'
                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                }`}>
                  {drawer.data.priority}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Empresa</p>
                <p className="text-gray-900 dark:text-white">{drawer.data.company}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Fecha</p>
                <p className="text-gray-900 dark:text-white">{drawer.data.date}</p>
              </div>
            </div>
          )}
        </Drawer>
      )}
    </div>
  );
};

export default AdminOverview;

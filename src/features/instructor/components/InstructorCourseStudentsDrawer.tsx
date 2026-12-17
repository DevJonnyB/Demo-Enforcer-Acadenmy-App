import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { X, Users, Mail, Phone, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { Course } from '../../../data/coursesData';

interface CourseParticipant {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  lastActivity: string;
  progress: number;
  status: 'al-dia' | 'retraso' | 'riesgo';
}

interface InstructorCourseStudentsDrawerProps {
  course: Course;
  onClose: () => void;
}

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

const seeded = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const COMPANY_SAMPLES = [
  'PetroCo',
  'DrillMaster',
  'GeoEnergy',
  'Offshore MX',
  'RefineOne',
  'EnerGulf',
  'BlueRig',
  'CoreLabs'
];

const NAME_SAMPLES = [
  'Adriana Torres',
  'Juan Hernández',
  'Mariana López',
  'Rodrigo Sánchez',
  'Patricia Fernández',
  'Emilio Castro',
  'Beatriz Morales',
  'César Navarro',
  'Laura Vázquez',
  'Diego Campos',
  'Daniela Ríos',
  'Víctor Ortega',
  'Liliana Pineda',
  'Óscar Ramírez',
  'Rebeca Aguilar',
  'Fátima Ruiz',
  'Humberto Reyes',
  'Carolina Méndez'
];

// Generates deterministic participants per course so analytics stay consistent.
const buildParticipants = (course: Course): CourseParticipant[] => {
  const baseCount = clamp(Math.round(course.students / 150), 6, 12);

  return Array.from({ length: baseCount }).map((_, index) => {
    const nameIndex = (index + course.id) % NAME_SAMPLES.length;
    const name = NAME_SAMPLES[nameIndex];
    const seed = course.id * 13.37 + index * 5.21;
    const email = `${name.toLowerCase().replace(/[^a-z]/g, '.')}.${course.id}@enforcer.mx`;
    const phone = `+52 55 ${Math.floor(1000 + seeded(seed) * 8999)} ${Math.floor(1000 + seeded(seed + 1) * 8999)}`;
    const company = COMPANY_SAMPLES[(index + Math.round(seed)) % COMPANY_SAMPLES.length];
    const progress = clamp(Math.round(40 + seeded(seed + 2) * 55), 10, 100);

    const status: CourseParticipant['status'] = progress >= 80
      ? 'al-dia'
      : progress >= 50
        ? 'retraso'
        : 'riesgo';

    const lastActivityOffset = Math.round(seeded(seed + 3) * 10);
    const date = new Date();
    date.setDate(date.getDate() - lastActivityOffset);
    const lastActivity = date.toISOString().split('T')[0];

    return {
      id: index + 1,
      name,
      email,
      phone,
      company,
      progress,
      status,
      lastActivity,
    };
  });
};

export const InstructorCourseStudentsDrawer: React.FC<InstructorCourseStudentsDrawerProps> = ({ course, onClose }) => {
  const participants = useMemo(() => buildParticipants(course), [course]);
  const studentsOnTrack = participants.filter((participant) => participant.status === 'al-dia').length;
  const studentsDelayed = participants.filter((participant) => participant.status === 'retraso').length;
  const studentsAtRisk = participants.filter((participant) => participant.status === 'riesgo').length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-stretch justify-end bg-black/50"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 240, damping: 32 }}
        className="h-full w-full max-w-xl border-l border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between border-b border-gray-200 p-6 dark:border-gray-800">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Users className="h-4 w-4" />
              Cohorte activa
            </p>
            <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{course.title}</h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Vista rápida de estudiantes inscritos y su último seguimiento.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <section className="grid grid-cols-1 gap-4 border-b border-gray-200 p-6 dark:border-gray-800 sm:grid-cols-3">
          <div className="rounded-xl bg-green-50 p-4 text-green-700 dark:bg-green-900/20 dark:text-green-300">
            <p className="text-xs font-semibold uppercase tracking-wide">Al día</p>
            <p className="mt-2 text-2xl font-bold">{studentsOnTrack}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-4 text-amber-700 dark:bg-yellow-900/20 dark:text-yellow-300">
            <p className="text-xs font-semibold uppercase tracking-wide">Con retraso</p>
            <p className="mt-2 text-2xl font-bold">{studentsDelayed}</p>
          </div>
          <div className="rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-300">
            <p className="text-xs font-semibold uppercase tracking-wide">En riesgo</p>
            <p className="mt-2 text-2xl font-bold">{studentsAtRisk}</p>
          </div>
        </section>

        <div className="flex-1 overflow-y-auto">
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {participants.map((participant) => (
              <li key={participant.id} className="px-6 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{participant.name}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{participant.company}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" />
                        {participant.email}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" />
                        {participant.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Última actividad {participant.lastActivity}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{participant.progress}%</p>
                    <span
                      className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                        participant.status === 'al-dia'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                          : participant.status === 'retraso'
                            ? 'bg-amber-100 text-amber-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      }`}
                    >
                      {participant.status === 'al-dia' && <ShieldCheck className="h-3.5 w-3.5" />}
                      {participant.status === 'retraso' && <AlertTriangle className="h-3.5 w-3.5" />}
                      {participant.status === 'riesgo' && <AlertTriangle className="h-3.5 w-3.5" />}
                      {participant.status === 'al-dia' ? 'Al día' : participant.status === 'retraso' ? 'Retraso' : 'Riesgo'}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </motion.aside>
    </motion.div>
  );
};

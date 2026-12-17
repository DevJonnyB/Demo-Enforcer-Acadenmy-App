import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Upload, Calendar, FileText } from 'lucide-react';

interface Activity {
  id: string;
  type: 'completion' | 'upload' | 'scheduled' | 'certificate';
  title: string;
  description: string;
  timestamp: string;
}

const MOCK_ACTIVITIES: Activity[] = [
  {
    id: '1',
    type: 'completion',
    title: 'Módulo completado',
    description: 'Completaste "Módulo 5: Técnicas Avanzadas"',
    timestamp: '2025-10-19T14:30:00',
  },
  {
    id: '2',
    type: 'upload',
    title: 'Tarea subida',
    description: 'Subiste "Análisis de Perforación.pdf"',
    timestamp: '2025-10-18T15:45:00',
  },
  {
    id: '3',
    type: 'scheduled',
    title: 'Nueva clase agendada',
    description: 'Geología del Petróleo - 22 Oct 2025',
    timestamp: '2025-10-17T10:00:00',
  },
  {
    id: '4',
    type: 'certificate',
    title: 'Certificado emitido',
    description: 'DC-3: NOM-009 Trabajo en Alturas',
    timestamp: '2025-10-15T09:00:00',
  },
];

const getActivityIcon = (type: Activity['type']) => {
  switch (type) {
    case 'completion':
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    case 'upload':
      return <Upload className="w-5 h-5 text-blue-500" />;
    case 'scheduled':
      return <Calendar className="w-5 h-5 text-purple-500" />;
    case 'certificate':
      return <FileText className="w-5 h-5 text-yellow-500" />;
  }
};

const getActivityColor = (type: Activity['type']) => {
  switch (type) {
    case 'completion':
      return 'bg-green-100 dark:bg-green-900/30';
    case 'upload':
      return 'bg-blue-100 dark:bg-blue-900/30';
    case 'scheduled':
      return 'bg-purple-100 dark:bg-purple-900/30';
    case 'certificate':
      return 'bg-yellow-100 dark:bg-yellow-900/30';
  }
};

const getRelativeTime = (timestamp: string) => {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now.getTime() - then.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return 'Hace menos de 1 hora';
  if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
  if (diffDays < 7) return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
  
  return then.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
};

export const ActivityFeed: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="space-y-4">
        {MOCK_ACTIVITIES.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start space-x-3"
          >
            {/* Icon */}
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getActivityColor(activity.type)}`}>
              {getActivityIcon(activity.type)}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {activity.title}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                {activity.description}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {getRelativeTime(activity.timestamp)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {MOCK_ACTIVITIES.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p className="text-sm">No hay actividad reciente</p>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Info, CheckCircle, AlertTriangle } from 'lucide-react';

type AlertType = 'error' | 'warning' | 'info' | 'success';

interface Alert {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  timestamp: string;
}

const MOCK_ALERTS: Alert[] = [
  {
    id: '1',
    type: 'warning',
    title: 'Certificaciones por vencer',
    message: '5 certificaciones DC-3 vencen en los próximos 7 días',
    timestamp: '2025-10-19T10:30:00',
  },
  {
    id: '2',
    type: 'info',
    title: 'Sesiones con aforo bajo',
    message: '3 sesiones tienen menos del 50% de capacidad ocupada',
    timestamp: '2025-10-19T09:15:00',
  },
  {
    id: '3',
    type: 'success',
    title: 'Meta alcanzada',
    message: 'Se alcanzó la meta mensual de certificaciones (120/100)',
    timestamp: '2025-10-19T08:00:00',
  },
  {
    id: '4',
    type: 'error',
    title: 'Fallo en integración',
    message: 'Error al sincronizar con sistema STPS. Reintentando...',
    timestamp: '2025-10-18T23:45:00',
  },
];

const getAlertIcon = (type: AlertType) => {
  switch (type) {
    case 'error':
      return <AlertCircle className="w-5 h-5" />;
    case 'warning':
      return <AlertTriangle className="w-5 h-5" />;
    case 'info':
      return <Info className="w-5 h-5" />;
    case 'success':
      return <CheckCircle className="w-5 h-5" />;
  }
};

const getAlertColors = (type: AlertType) => {
  switch (type) {
    case 'error':
      return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200';
    case 'warning':
      return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200';
    case 'info':
      return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200';
    case 'success':
      return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200';
  }
};

export const Alerts: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Alertas y Notificaciones
      </h2>
      
      <div className="space-y-3">
        {MOCK_ALERTS.map((alert, index) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-4 rounded-lg border ${getAlertColors(alert.type)}`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                {getAlertIcon(alert.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{alert.title}</p>
                <p className="text-sm mt-1 opacity-90">{alert.message}</p>
                <p className="text-xs mt-2 opacity-75">
                  {new Date(alert.timestamp).toLocaleString('es-MX', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {MOCK_ALERTS.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No hay alertas pendientes</p>
        </div>
      )}
    </div>
  );
};

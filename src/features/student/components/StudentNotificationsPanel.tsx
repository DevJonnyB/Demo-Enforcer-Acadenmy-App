import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2, RefreshCw } from 'lucide-react';
import { useStudentNotifications } from '../context/StudentNotificationsContext';
import { formatRelativeTime } from '../../../utils/formatRelativeTime';

interface StudentNotificationsPanelProps {
  open: boolean;
  onClose: () => void;
}

const categoryStyles = {
  info: 'border-blue-400/40 bg-blue-500/10',
  success: 'border-green-400/40 bg-green-500/10',
  warning: 'border-amber-400/40 bg-amber-500/10',
} as const;

export const StudentNotificationsPanel: React.FC<StudentNotificationsPanelProps> = ({ open, onClose }) => {
  const {
    notifications,
    dismissNotification,
    clearNotifications,
    restoreDemoNotifications,
  } = useStudentNotifications();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-3xl bg-gray-900 text-white rounded-2xl shadow-2xl border border-white/10"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <p className="text-sm uppercase tracking-wide text-orange-400 font-semibold">Centro de notificaciones</p>
                <h3 className="text-2xl font-bold">{notifications.length} notificaciones</h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                aria-label="Cerrar panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-4 flex flex-wrap gap-3 border-b border-white/5">
              <button
                onClick={clearNotifications}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                Limpiar todo
              </button>
              <button
                onClick={restoreDemoNotifications}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 text-sm font-semibold text-orange-200"
              >
                <RefreshCw className="w-4 h-4" />
                Restaurar demo
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-6 py-6 space-y-4">
              {notifications.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl">
                  <p className="text-lg font-semibold">No tienes notificaciones</p>
                  <p className="text-sm text-gray-400 mt-2">Te avisaremos en cuanto haya actividades, certificados o mensajes nuevos.</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`relative border rounded-2xl p-4 pr-12 ${categoryStyles[notification.category]}`}
                  >
                    <button
                      onClick={() => dismissNotification(notification.id)}
                      className="absolute top-3 right-3 p-1 rounded-full hover:bg-white/10"
                      aria-label="Descartar notificación"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <p className="text-xs uppercase tracking-wide text-white/70">{formatRelativeTime(notification.timestamp)}</p>
                    <h4 className="text-lg font-semibold mt-1">{notification.title}</h4>
                    <p className="text-sm text-white/80 mt-1">{notification.message}</p>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

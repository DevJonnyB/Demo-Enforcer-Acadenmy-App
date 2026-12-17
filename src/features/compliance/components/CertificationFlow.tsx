import { motion } from 'framer-motion';
import {
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  Award,
  XCircle,
  ArrowRight,
} from 'lucide-react';

type CertificationState =
  | 'PENDIENTE'
  | 'EN_REVISION'
  | 'VALIDADO'
  | 'EMITIDO'
  | 'RECHAZADO'
  | 'ANULADO';

interface StateTransition {
  from: CertificationState;
  to: CertificationState;
  action: string;
  requiredRole?: string[];
}

interface CertificationFlowProps {
  currentState: CertificationState;
  onTransition?: (newState: CertificationState) => void;
  readonly?: boolean;
  showHistory?: boolean;
  history?: Array<{
    state: CertificationState;
    timestamp: Date;
    user: string;
    notes?: string;
  }>;
}

const states: Record<
  CertificationState,
  {
    label: string;
    icon: typeof FileText;
    color: string;
    bgColor: string;
    description: string;
  }
> = {
  PENDIENTE: {
    label: 'Pendiente',
    icon: Clock,
    color: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-100 dark:bg-gray-800',
    description: 'Certificado en proceso de creación',
  },
  EN_REVISION: {
    label: 'En Revisión',
    icon: FileText,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    description: 'Documentación bajo revisión',
  },
  VALIDADO: {
    label: 'Validado',
    icon: CheckCircle,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    description: 'Información verificada y aprobada',
  },
  EMITIDO: {
    label: 'Emitido',
    icon: Award,
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    description: 'Certificado oficial generado',
  },
  RECHAZADO: {
    label: 'Rechazado',
    icon: XCircle,
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    description: 'Solicitud rechazada',
  },
  ANULADO: {
    label: 'Anulado',
    icon: AlertCircle,
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    description: 'Certificado cancelado',
  },
};

const transitions: StateTransition[] = [
  { from: 'PENDIENTE', to: 'EN_REVISION', action: 'Enviar a revisión' },
  { from: 'EN_REVISION', to: 'VALIDADO', action: 'Validar', requiredRole: ['admin', 'instructor'] },
  { from: 'EN_REVISION', to: 'RECHAZADO', action: 'Rechazar', requiredRole: ['admin'] },
  { from: 'VALIDADO', to: 'EMITIDO', action: 'Emitir certificado', requiredRole: ['admin'] },
  { from: 'EMITIDO', to: 'ANULADO', action: 'Anular', requiredRole: ['admin'] },
  { from: 'RECHAZADO', to: 'PENDIENTE', action: 'Reiniciar proceso' },
];

export default function CertificationFlow({
  currentState,
  onTransition,
  readonly = false,
  showHistory = true,
  history = [],
}: CertificationFlowProps) {
  const currentStateConfig = states[currentState];
  const StateIcon = currentStateConfig.icon;

  const availableTransitions = transitions.filter((t) => t.from === currentState);

  const stateSequence: CertificationState[] = [
    'PENDIENTE',
    'EN_REVISION',
    'VALIDADO',
    'EMITIDO',
  ];

  const currentIndex = stateSequence.indexOf(currentState);
  const isRejectedOrCanceled = currentState === 'RECHAZADO' || currentState === 'ANULADO';

  const handleTransition = (newState: CertificationState) => {
    if (onTransition && !readonly) {
      onTransition(newState);
    }
  };

  return (
    <div className="space-y-6">
      {/* Current State Card */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-xl shadow-lg p-6 ${currentStateConfig.bgColor}`}
      >
        <div className="flex items-center gap-4">
          <div className={`p-4 rounded-full bg-white dark:bg-gray-900 ${currentStateConfig.color}`}>
            <StateIcon className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${currentStateConfig.color}`}>
              {currentStateConfig.label}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {currentStateConfig.description}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Linear Progress Flow */}
      {!isRejectedOrCanceled && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-6">
            Progreso del Proceso
          </h4>

          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${(currentIndex / (stateSequence.length - 1)) * 100}%`,
                }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-blue-600 rounded-full"
              />
            </div>

            {/* State Nodes */}
            <div className="relative flex justify-between">
              {stateSequence.map((state, index) => {
                const stateConfig = states[state];
                const StateNodeIcon = stateConfig.icon;
                const isActive = state === currentState;
                const isCompleted = index < currentIndex;
                const isFuture = index > currentIndex;

                return (
                  <div key={state} className="flex flex-col items-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`
                        w-10 h-10 rounded-full flex items-center justify-center
                        transition-all duration-300 z-10
                        ${
                          isActive
                            ? `${stateConfig.bgColor} ${stateConfig.color} ring-4 ring-blue-200 dark:ring-blue-900 scale-110`
                            : isCompleted
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                        }
                      `}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <StateNodeIcon className="w-5 h-5" />
                      )}
                    </motion.div>

                    <span
                      className={`
                        mt-3 text-xs font-medium text-center max-w-[80px]
                        ${
                          isActive
                            ? stateConfig.color
                            : isFuture
                            ? 'text-gray-400 dark:text-gray-500'
                            : 'text-gray-600 dark:text-gray-400'
                        }
                      `}
                    >
                      {stateConfig.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Available Actions */}
      {!readonly && availableTransitions.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
            Acciones Disponibles
          </h4>

          <div className="space-y-3">
            {availableTransitions.map((transition, index) => {
              const nextStateConfig = states[transition.to];
              const NextIcon = nextStateConfig.icon;

              return (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleTransition(transition.to)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${nextStateConfig.bgColor}`}>
                      <NextIcon className={`w-5 h-5 ${nextStateConfig.color}`} />
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {transition.action}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Cambiar a: {nextStateConfig.label}
                      </div>
                    </div>
                  </div>

                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* History Timeline */}
      {showHistory && history.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
            Historial de Cambios
          </h4>

          <div className="space-y-4">
            {history.map((entry, index) => {
              const entryStateConfig = states[entry.state];
              const EntryIcon = entryStateConfig.icon;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex gap-4"
                >
                  {/* Timeline Dot */}
                  <div className="flex flex-col items-center">
                    <div className={`p-2 rounded-full ${entryStateConfig.bgColor}`}>
                      <EntryIcon className={`w-4 h-4 ${entryStateConfig.color}`} />
                    </div>
                    {index < history.length - 1 && (
                      <div className="w-0.5 h-full bg-gray-200 dark:bg-gray-700 mt-2" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-6">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-medium ${entryStateConfig.color}`}>
                        {entryStateConfig.label}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        •
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {entry.user}
                      </span>
                    </div>

                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {entry.timestamp.toLocaleDateString('es-MX', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>

                    {entry.notes && (
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* State Legend */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
          Estados del Certificado
        </h4>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(states).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <div
                key={key}
                className={`flex items-center gap-2 p-3 rounded-lg ${config.bgColor}`}
              >
                <Icon className={`w-4 h-4 ${config.color}`} />
                <span className={`text-sm font-medium ${config.color}`}>
                  {config.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

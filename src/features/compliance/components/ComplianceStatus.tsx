import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, TrendingUp } from 'lucide-react';

type ComplianceLevel = 'COMPLETO' | 'ALTO' | 'MEDIO' | 'BAJO' | 'CRITICO';

interface ComplianceStatusProps {
  percentage: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  showTooltip?: boolean;
  details?: {
    total: number;
    compliant: number;
    partial: number;
    nonCompliant: number;
  };
}

export default function ComplianceStatus({
  percentage,
  showLabel = true,
  size = 'md',
  animated = true,
  showTooltip = true,
  details,
}: ComplianceStatusProps) {
  const getComplianceLevel = (percent: number): ComplianceLevel => {
    if (percent >= 95) return 'COMPLETO';
    if (percent >= 80) return 'ALTO';
    if (percent >= 60) return 'MEDIO';
    if (percent >= 40) return 'BAJO';
    return 'CRITICO';
  };

  const level = getComplianceLevel(percentage);

  const config = {
    COMPLETO: {
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      borderColor: 'border-green-500',
      ringColor: 'ring-green-500',
      label: 'Completo',
      icon: CheckCircle2,
      gradient: 'from-green-500 to-emerald-600',
    },
    ALTO: {
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      borderColor: 'border-blue-500',
      ringColor: 'ring-blue-500',
      label: 'Alto',
      icon: TrendingUp,
      gradient: 'from-blue-500 to-cyan-600',
    },
    MEDIO: {
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
      borderColor: 'border-yellow-500',
      ringColor: 'ring-yellow-500',
      label: 'Medio',
      icon: AlertTriangle,
      gradient: 'from-yellow-500 to-orange-600',
    },
    BAJO: {
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
      borderColor: 'border-orange-500',
      ringColor: 'ring-orange-500',
      label: 'Bajo',
      icon: AlertTriangle,
      gradient: 'from-orange-500 to-red-600',
    },
    CRITICO: {
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-100 dark:bg-red-900/30',
      borderColor: 'border-red-500',
      ringColor: 'ring-red-500',
      label: 'Crítico',
      icon: XCircle,
      gradient: 'from-red-500 to-rose-600',
    },
  };

  const sizeConfig = {
    sm: {
      badge: 'px-2 py-1 text-xs',
      icon: 'w-3 h-3',
      circle: 'w-12 h-12',
      text: 'text-xs',
      percentage: 'text-lg',
    },
    md: {
      badge: 'px-3 py-1.5 text-sm',
      icon: 'w-4 h-4',
      circle: 'w-16 h-16',
      text: 'text-sm',
      percentage: 'text-xl',
    },
    lg: {
      badge: 'px-4 py-2 text-base',
      icon: 'w-5 h-5',
      circle: 'w-24 h-24',
      text: 'text-base',
      percentage: 'text-3xl',
    },
  };

  const currentConfig = config[level];
  const currentSize = sizeConfig[size];
  const Icon = currentConfig.icon;

  const TooltipContent = () => (
    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
      <div className="space-y-1">
        <div className="font-semibold border-b border-gray-700 pb-1 mb-1">
          Cumplimiento: {percentage}%
        </div>
        {details && (
          <>
            <div className="flex justify-between gap-4">
              <span className="text-gray-300">Total requisitos:</span>
              <span className="font-medium">{details.total}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-green-400">Cumple:</span>
              <span className="font-medium">{details.compliant}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-yellow-400">Parcial:</span>
              <span className="font-medium">{details.partial}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-red-400">No cumple:</span>
              <span className="font-medium">{details.nonCompliant}</span>
            </div>
          </>
        )}
      </div>
      {/* Arrow */}
      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
        <div className="w-2 h-2 bg-gray-900 dark:bg-gray-700 rotate-45" />
      </div>
    </div>
  );

  return (
    <div className="relative group inline-block">
      {/* Badge Style */}
      {size === 'sm' && (
        <motion.div
          initial={animated ? { opacity: 0, scale: 0.9 } : {}}
          animate={{ opacity: 1, scale: 1 }}
          className={`
            inline-flex items-center gap-1.5 rounded-full font-medium
            ${currentSize.badge}
            ${currentConfig.color}
            ${currentConfig.bgColor}
          `}
        >
          <Icon className={currentSize.icon} />
          {showLabel && <span>{percentage}%</span>}
        </motion.div>
      )}

      {/* Circular Progress */}
      {(size === 'md' || size === 'lg') && (
        <motion.div
          initial={animated ? { opacity: 0, scale: 0.8 } : {}}
          animate={{ opacity: 1, scale: 1 }}
          className="relative inline-flex items-center justify-center"
        >
          {/* Background Circle */}
          <svg className={currentSize.circle}>
            <circle
              cx="50%"
              cy="50%"
              r="45%"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-gray-200 dark:text-gray-700"
            />
            
            {/* Progress Circle */}
            <motion.circle
              cx="50%"
              cy="50%"
              r="45%"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45} ${2 * Math.PI * 45}`}
              initial={animated ? { strokeDashoffset: 2 * Math.PI * 45 } : {}}
              animate={{
                strokeDashoffset: 2 * Math.PI * 45 * (1 - percentage / 100),
              }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
            />

            {/* Gradient Definition */}
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" className={currentConfig.gradient.split(' ')[0].replace('from-', '')} />
                <stop offset="100%" className={currentConfig.gradient.split(' ')[1].replace('to-', '')} />
              </linearGradient>
            </defs>
          </svg>

          {/* Center Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className={`font-bold ${currentConfig.color} ${currentSize.percentage}`}
              initial={animated ? { opacity: 0 } : {}}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {percentage}%
            </motion.span>
            {showLabel && size === 'lg' && (
              <span className={`${currentConfig.color} ${currentSize.text} font-medium mt-1`}>
                {currentConfig.label}
              </span>
            )}
          </div>
        </motion.div>
      )}

      {/* Tooltip */}
      {showTooltip && <TooltipContent />}
    </div>
  );
}

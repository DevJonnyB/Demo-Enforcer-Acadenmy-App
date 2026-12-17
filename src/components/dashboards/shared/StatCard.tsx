import React from 'react';
import { motion } from 'framer-motion';
import { Video as LucideIcon } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  delay?: number;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
    period: string;
  };
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  delay = 0,
  description,
  trend
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        delay,
        type: "spring",
        stiffness: 200,
        damping: 20
      }}
      whileHover={{ 
        scale: 1.02, 
        y: -2,
        transition: { duration: 0.2 }
      }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 relative overflow-hidden group"
    >
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5 transform translate-x-8 -translate-y-8">
        <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: delay + 0.2 }}
              className="text-gray-600 text-sm font-semibold uppercase tracking-wider mb-2"
            >
              {title}
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.3, type: "spring", stiffness: 200 }}
              className="text-3xl font-bold text-[#1F1F1F] mb-1"
            >
              {typeof value === 'number' ? (
                <AnimatedCounter value={value} delay={delay + 0.5} />
              ) : (
                value
              )}
            </motion.div>

            {description && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: delay + 0.4 }}
                className="text-gray-500 text-sm"
              >
                {description}
              </motion.p>
            )}
          </div>
          
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
              delay: delay + 0.1,
              type: "spring",
              stiffness: 200,
              damping: 15
            }}
            className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
            style={{ backgroundColor: color }}
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>
        </div>

        {/* Trend Indicator */}
        {trend && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.5 }}
            className={`flex items-center space-x-2 text-sm font-semibold ${
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            }`}
          >
            <span className="text-lg">{trend.isPositive ? '↗' : '↘'}</span>
            <span>{Math.abs(trend.value)}% {trend.period}</span>
          </motion.div>
        )}

        {/* Decorative Line */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ delay: delay + 0.6, duration: 0.8 }}
          className="mt-4 h-1 bg-gray-100 rounded-full overflow-hidden"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '60%' }}
            transition={{ delay: delay + 0.8, duration: 1 }}
            className="h-full rounded-full"
            style={{ backgroundColor: color }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default StatCard;
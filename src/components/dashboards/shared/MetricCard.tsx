import React from 'react';
import { motion } from 'framer-motion';
import { Video as LucideIcon } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

interface MetricCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  delay?: number;
  prefix?: string;
  suffix?: string;
  format?: 'number' | 'currency';
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  delay = 0,
  prefix = '',
  suffix = '',
  format = 'number',
  trend
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        delay,
        type: "spring",
        stiffness: 200,
        damping: 20
      }}
      whileHover={{ 
        scale: 1.02, 
        y: -4,
        transition: { duration: 0.2 }
      }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 relative overflow-hidden group"
    >
      {/* Background Gradient Overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300"
           style={{ background: `linear-gradient(135deg, ${color}, transparent)` }} />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: delay + 0.2 }}
              className="text-gray-600 text-sm font-medium mb-2 uppercase tracking-wide"
            >
              {title}
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.3, type: "spring", stiffness: 200 }}
              className="text-3xl font-bold text-[#1F1F1F] mb-1"
            >
              {prefix}
              <AnimatedCounter 
                value={value} 
                duration={2} 
                delay={delay + 0.5}
                decimals={format === 'currency' ? 0 : 0}
              />
              {suffix}
            </motion.div>

            {trend && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: delay + 0.6 }}
                className={`flex items-center space-x-1 text-sm font-medium ${
                  trend.isPositive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                <span>{trend.isPositive ? '↗' : '↘'}</span>
                <span>{Math.abs(trend.value)}%</span>
              </motion.div>
            )}
          </div>
          
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
              delay: delay + 0.1,
              type: "spring",
              stiffness: 200,
              damping: 15
            }}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg relative`}
            style={{ backgroundColor: color }}
          >
            <Icon className="w-7 h-7 text-white" />
            
            {/* Pulse effect */}
            <motion.div
              className="absolute inset-0 rounded-2xl"
              style={{ backgroundColor: color }}
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.3, 0, 0.3]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: delay + 1
              }}
            />
          </motion.div>
        </div>

        {/* Progress Indicator */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ delay: delay + 0.7, duration: 0.8 }}
          className="h-1 bg-gray-100 rounded-full overflow-hidden"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '75%' }}
            transition={{ delay: delay + 0.9, duration: 1 }}
            className="h-full rounded-full"
            style={{ backgroundColor: color }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default MetricCard;
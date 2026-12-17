import React from 'react';
import { motion } from 'framer-motion';

interface NotificationBadgeProps {
  count: number;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count,
  color = '#EF4444',
  size = 'md',
  pulse = true
}) => {
  if (count === 0) return null;

  const sizeClasses = {
    sm: 'w-4 h-4 text-xs',
    md: 'w-5 h-5 text-xs',
    lg: 'w-6 h-6 text-sm'
  };

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 15 }}
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center text-white font-bold shadow-lg relative`}
      style={{ backgroundColor: color }}
    >
      <span>{count > 99 ? '99+' : count}</span>
      
      {pulse && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ backgroundColor: color }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.7, 0, 0.7]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}
    </motion.div>
  );
};

export default NotificationBadge;
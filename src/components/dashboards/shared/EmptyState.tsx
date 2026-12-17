import React from 'react';
import { motion } from 'framer-motion';
import { Video as LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  illustration
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center relative overflow-hidden"
    >
      {/* Decorative Elements */}
      <div className="absolute top-4 left-4 w-2 h-2 bg-[#E05A2A] rounded-full opacity-20" />
      <div className="absolute top-8 right-8 w-1 h-1 bg-[#E05A2A] rounded-full opacity-30" />
      <div className="absolute bottom-6 left-8 w-1.5 h-1.5 bg-[#E05A2A] rounded-full opacity-25" />

      {/* Illustration or Icon */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
        className="mb-8"
      >
        {illustration ? (
          <img src={illustration} alt={title} className="w-32 h-32 mx-auto opacity-60" />
        ) : (
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
            <Icon className="w-10 h-10 text-gray-400" />
          </div>
        )}
      </motion.div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-2xl font-bold text-[#1F1F1F] mb-4">{title}</h3>
        <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">{description}</p>
        
        {actionLabel && onAction && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            whileHover={{ 
              scale: 1.05,
              boxShadow: "0 10px 25px rgba(224, 90, 42, 0.15)"
            }}
            whileTap={{ scale: 0.95 }}
            onClick={onAction}
            className="px-8 py-4 bg-gradient-to-r from-[#E05A2A] to-orange-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {actionLabel}
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );
};

export default EmptyState;
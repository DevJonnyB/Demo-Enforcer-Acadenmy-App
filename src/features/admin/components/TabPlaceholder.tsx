import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

interface TabPlaceholderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export const TabPlaceholder: React.FC<TabPlaceholderProps> = ({ title, description, icon }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-96 flex flex-col items-center justify-center text-center"
    >
      {icon || <AlertCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />}
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
      {description && <p className="text-gray-600 dark:text-gray-400 max-w-md">{description}</p>}
    </motion.div>
  );
};

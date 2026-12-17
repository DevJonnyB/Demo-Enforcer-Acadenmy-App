import React from "react";
import { motion } from "framer-motion";

interface SectionProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  variant?: "default" | "elevated" | "bordered";
}

export const AdminSection: React.FC<SectionProps> = ({
  title,
  subtitle,
  icon,
  actions,
  children,
  variant = "default",
}) => {
  const variantStyles = {
    default:
      "bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-xl p-6",
    elevated:
      "bg-white dark:bg-[#1F1F1F] rounded-xl p-6 shadow-lg shadow-black/10 dark:shadow-black/30",
    bordered:
      "bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-[#1F1F1F] border-2 border-[#E05A2A]/20 rounded-xl p-6",
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={variantStyles[variant]}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-start space-x-4">
          {icon && <div className="text-3xl">{icon}</div>}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center space-x-2">{actions}</div>}
      </div>

      {/* Content */}
      <div>{children}</div>
    </motion.section>
  );
};

export default AdminSection;

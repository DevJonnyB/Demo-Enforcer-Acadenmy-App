import { FC } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

interface KpiProps {
  title: string
  value: number | string
  suffix?: string
  prefix?: string
  trend?: number
  to?: string
  onClick?: () => void
  icon?: React.ReactNode
}

export const Kpi: FC<KpiProps> = ({
  title,
  value,
  suffix,
  prefix,
  trend,
  to,
  onClick,
  icon,
}) => {
  const Component = to ? Link : motion.div

  return (
    <Component
      to={to || '#'}
      onClick={onClick}
      className="relative p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {title}
        </h3>
        {icon && (
          <div className="text-gray-400 dark:text-gray-500">
            {icon}
          </div>
        )}
      </div>
      
      <div className="flex items-baseline">
        {prefix && (
          <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 mr-1">
            {prefix}
          </span>
        )}
        <span className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
        </span>
        {suffix && (
          <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 ml-1">
            {suffix}
          </span>
        )}
      </div>

      {trend !== undefined && (
        <div className={`mt-2 flex items-center text-sm ${
          trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
        }`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </div>
      )}

      {/* Animated hover indicator */}
      <motion.div
        className="absolute inset-0 rounded-lg border-2 border-transparent"
        initial={false}
        whileHover={{
          borderColor: 'rgba(99, 102, 241, 0.4)',
        }}
      />
    </Component>
  )
}
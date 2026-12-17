import React from 'react';
import { motion } from 'framer-motion';
import { guestTheme } from '../theme';

export interface GuestStat {
  label: string;
  value: string;
  caption?: string;
  icon?: React.ReactNode;
}

interface GuestStatsGridProps {
  stats: GuestStat[];
  columns?: 2 | 3 | 4;
}

export const GuestStatsGrid: React.FC<GuestStatsGridProps> = ({ stats, columns = 3 }) => {
  const columnClass = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4'
  }[columns];

  return (
    <div className={`grid gap-4 ${columnClass}`}>
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className={`flex flex-col gap-2 rounded-2xl border ${guestTheme.border} ${guestTheme.surface} px-6 py-6 shadow-lg`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {stat.icon}
            <span>{stat.label}</span>
          </div>
          <div className={`text-3xl font-extrabold text-slate-900 dark:text-white`}>{stat.value}</div>
          {stat.caption ? (
            <p className={`text-sm ${guestTheme.secondaryText}`}>{stat.caption}</p>
          ) : null}
        </motion.div>
      ))}
    </div>
  );
};

export default GuestStatsGrid;

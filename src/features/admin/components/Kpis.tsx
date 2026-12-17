import React from 'react';
import { motion } from 'framer-motion';
import { Users, GraduationCap, Award, DollarSign, TrendingUp, ShieldCheck } from 'lucide-react';
import { AnimatedCounter } from '../../../shared/components/AnimatedCounter';
import { reportsService } from '../../../services/mock/reports.service';

interface KpiCardProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: React.ReactNode;
  color: string;
  change?: number;
}

const KpiCard: React.FC<KpiCardProps> = ({ 
  title, 
  value, 
  prefix = '', 
  suffix = '', 
  icon, 
  color,
  change 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            {title}
          </p>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {prefix}
              <AnimatedCounter value={value} />
              {suffix}
            </span>
            {change !== undefined && (
              <span
                className={`text-sm font-medium ${
                  change >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {change >= 0 ? '+' : ''}{change}%
              </span>
            )}
          </div>
        </div>
        <div
          className="p-3 rounded-lg"
          style={{ backgroundColor: `${color}20` }}
        >
          <div style={{ color }}>{icon}</div>
        </div>
      </div>
    </motion.div>
  );
};

export const Kpis: React.FC = () => {
  const [metrics, setMetrics] = React.useState({
    totalUsers: 0,
    activeCourses: 0,
    certifications: 0,
    revenue: 0,
    nps: 0,
    complianceRate: 0,
  });

  React.useEffect(() => {
    reportsService.getFinancialMetrics().then(setMetrics);
  }, []);

  const kpis = [
    {
      title: 'Total Usuarios',
      value: metrics.totalUsers,
      icon: <Users className="w-6 h-6" />,
      color: '#E05A2A',
      change: 12.5,
    },
    {
      title: 'Cursos Activos',
      value: metrics.activeCourses,
      icon: <GraduationCap className="w-6 h-6" />,
      color: '#FFD700',
      change: 8.2,
    },
    {
      title: 'Certificaciones',
      value: metrics.certifications,
      icon: <Award className="w-6 h-6" />,
      color: '#10B981',
      change: 15.7,
    },
    {
      title: 'Ingresos Mensuales',
      value: metrics.revenue,
      prefix: '$',
      icon: <DollarSign className="w-6 h-6" />,
      color: '#3B82F6',
      change: 22.3,
    },
    {
      title: 'NPS Score',
      value: metrics.nps,
      icon: <TrendingUp className="w-6 h-6" />,
      color: '#8B5CF6',
      change: 5.1,
    },
    {
      title: 'Cumplimiento STPS',
      value: metrics.complianceRate,
      suffix: '%',
      icon: <ShieldCheck className="w-6 h-6" />,
      color: '#F59E0B',
      change: 3.2,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {kpis.map((kpi, index) => (
        <KpiCard key={index} {...kpi} />
      ))}
    </div>
  );
};

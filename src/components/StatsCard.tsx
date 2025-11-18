import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface StatsCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  color: 'teal' | 'blue' | 'amber';
}

const colorClasses = {
  teal: {
    bg: 'bg-gradient-to-br from-teal-500 to-teal-600',
    shadow: 'shadow-teal-500/30',
    text: 'text-teal-600 dark:text-teal-400',
  },
  blue: {
    bg: 'bg-gradient-to-br from-blue-500 to-blue-600',
    shadow: 'shadow-blue-500/30',
    text: 'text-blue-600 dark:text-blue-400',
  },
  amber: {
    bg: 'bg-gradient-to-br from-amber-500 to-amber-600',
    shadow: 'shadow-amber-500/30',
    text: 'text-amber-600 dark:text-amber-400',
  },
};

export function StatsCard({ title, value, subtitle, icon: Icon, color }: StatsCardProps) {
  const colors = colorClasses[color];

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 transition-all duration-200 hover:shadow-xl"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-slate-500 dark:text-slate-400 mb-2">{title}</p>
          <h2 className="text-slate-900 dark:text-white mb-1">{value}</h2>
          <p className={`${colors.text}`}>{subtitle}</p>
        </div>
        <div className={`w-12 h-12 ${colors.bg} rounded-xl flex items-center justify-center shadow-lg ${colors.shadow}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

import { useMemo } from 'react';
import { Subscription } from '../App';
import { Calendar, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface UpcomingRenewalsProps {
  subscriptions: Subscription[];
}

export function UpcomingRenewals({ subscriptions }: UpcomingRenewalsProps) {
  const upcomingSubscriptions = useMemo(() => {
    const today = new Date();
    
    return subscriptions
      .map((sub) => {
        const renewalDate = new Date(sub.renewalDate);
        const daysUntil = Math.ceil(
          (renewalDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );
        return { ...sub, daysUntil };
      })
      .filter((sub) => sub.daysUntil >= 0 && sub.daysUntil <= 30)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [subscriptions]);

  if (upcomingSubscriptions.length === 0) {
    return null;
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getDaysLabel = (days: number) => {
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-slate-900 dark:text-white mb-1">Upcoming Renewals</h3>
          <p className="text-slate-500 dark:text-slate-400">Next 30 days</p>
        </div>
        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
          <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
        </div>
      </div>

      <div className="space-y-3">
        {upcomingSubscriptions.map((subscription, index) => (
          <motion.div
            key={subscription.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-md flex-shrink-0"
                style={{ backgroundColor: subscription.color || '#14b8a6' }}
              >
                <span>{subscription.name.charAt(0).toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-slate-900 dark:text-white truncate">
                  {subscription.name}
                </h4>
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(subscription.renewalDate)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 flex-shrink-0">
              <div className="text-right">
                <p className="text-slate-900 dark:text-white">
                  ${subscription.price.toFixed(2)}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {subscription.billingCycle}
                </p>
              </div>
              <div
                className={`px-3 py-1 rounded-lg ${
                  subscription.daysUntil <= 3
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                    : subscription.daysUntil <= 7
                    ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                }`}
              >
                {getDaysLabel(subscription.daysUntil)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

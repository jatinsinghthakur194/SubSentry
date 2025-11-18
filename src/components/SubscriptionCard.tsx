import { Subscription } from '../App';
import { Calendar, DollarSign, Bell } from 'lucide-react';
import { motion } from 'motion/react';

interface SubscriptionCardProps {
  subscription: Subscription;
  onClick: () => void;
}

export function SubscriptionCard({ subscription, onClick }: SubscriptionCardProps) {
  const getDaysUntilRenewal = () => {
    const today = new Date();
    const renewalDate = new Date(subscription.renewalDate);
    const diffTime = renewalDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntil = getDaysUntilRenewal();
  const isUpcoming = daysUntil <= 7 && daysUntil >= 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const hasActiveAlerts =
    subscription.alerts.oneDayBefore ||
    subscription.alerts.threeDaysBefore ||
    subscription.alerts.sevenDaysBefore;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 cursor-pointer transition-all duration-200 hover:shadow-xl hover:shadow-slate-300/50 dark:hover:shadow-slate-900/50"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg"
            style={{ backgroundColor: subscription.color || '#14b8a6' }}
          >
            <span className="text-xl">
              {subscription.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="text-slate-900 dark:text-white">{subscription.name}</h3>
            <p className="text-slate-500 dark:text-slate-400">{subscription.category}</p>
          </div>
        </div>
        {hasActiveAlerts && (
          <div className="w-8 h-8 bg-teal-100 dark:bg-teal-900/30 rounded-lg flex items-center justify-center">
            <Bell className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
        )}
      </div>

      {/* Price */}
      <div className="flex items-baseline gap-2 mb-4">
        <DollarSign className="w-5 h-5 text-slate-400 dark:text-slate-500" />
        <span className="text-slate-900 dark:text-white">
          {subscription.price.toFixed(2)}
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          / {subscription.billingCycle}
        </span>
      </div>

      {/* Renewal Date */}
      <div
        className={`flex items-center justify-between p-3 rounded-xl ${
          isUpcoming
            ? 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
            : 'bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700'
        }`}
      >
        <div className="flex items-center gap-2">
          <Calendar
            className={`w-4 h-4 ${
              isUpcoming
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          />
          <span
            className={`${
              isUpcoming
                ? 'text-amber-900 dark:text-amber-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {formatDate(subscription.renewalDate)}
          </span>
        </div>
        {isUpcoming && (
          <span className="bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 px-2 py-1 rounded-lg">
            {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil}d`}
          </span>
        )}
      </div>
    </motion.div>
  );
}

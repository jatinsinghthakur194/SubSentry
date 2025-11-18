import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { SubscriptionCard } from './SubscriptionCard';
import { StatsCard } from './StatsCard';
import { SpendingChart } from './SpendingChart';
import { CategoryBreakdown } from './CategoryBreakdown';
import { UpcomingRenewals } from './UpcomingRenewals';
import { Subscription } from '../App';
import {
  Plus,
  Search,
  Settings,
  CreditCard,
  TrendingUp,
  Calendar,
  Filter,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface DashboardProps {
  subscriptions: Subscription[];
  onAddSubscription: () => void;
  onViewDetail: (subscription: Subscription) => void;
  onNavigateToSettings: () => void;
  darkMode: boolean;
  userName?: string;
}

export function Dashboard({
  subscriptions,
  onAddSubscription,
  onViewDetail,
  onNavigateToSettings,
  darkMode,
  userName = 'User',
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Calculate stats
  const stats = useMemo(() => {
    const monthlySpend = subscriptions.reduce((total, sub) => {
      const monthlyPrice =
        sub.billingCycle === 'monthly'
          ? sub.price
          : sub.billingCycle === 'yearly'
          ? sub.price / 12
          : sub.price / 3;
      return total + monthlyPrice;
    }, 0);

    const activeCount = subscriptions.length;

    const today = new Date();
    const upcomingCount = subscriptions.filter((sub) => {
      const renewalDate = new Date(sub.renewalDate);
      const daysUntil = Math.ceil(
        (renewalDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysUntil <= 7 && daysUntil >= 0;
    }).length;

    return {
      monthlySpend,
      activeCount,
      upcomingCount,
      yearlySpend: monthlySpend * 12,
    };
  }, [subscriptions]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(subscriptions.map((sub) => sub.category));
    return ['all', ...Array.from(cats)];
  }, [subscriptions]);

  // Filter subscriptions
  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      const matchesSearch = sub.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === 'all' || sub.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [subscriptions, searchQuery, categoryFilter]);

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-500/30">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-slate-900 dark:text-white">SubSentry</h1>
                <p className="text-slate-500 dark:text-slate-400">
                  Welcome back, {userName}
                </p>
              </div>
            </div>

            <Button
              onClick={onNavigateToSettings}
              variant="ghost"
              size="icon"
              className="rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          <StatsCard
            title="Monthly Spend"
            value={`$${stats.monthlySpend.toFixed(2)}`}
            subtitle={`$${stats.yearlySpend.toFixed(2)}/year`}
            icon={TrendingUp}
            color="teal"
          />
          <StatsCard
            title="Active Subscriptions"
            value={stats.activeCount.toString()}
            subtitle="Currently tracking"
            icon={CreditCard}
            color="blue"
          />
          <StatsCard
            title="Upcoming Renewals"
            value={stats.upcomingCount.toString()}
            subtitle="Next 7 days"
            icon={Calendar}
            color="amber"
          />
        </motion.div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <SpendingChart subscriptions={subscriptions} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <CategoryBreakdown subscriptions={subscriptions} />
          </motion.div>
        </div>

        {/* Upcoming Renewals Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="mb-8"
        >
          <UpcomingRenewals subscriptions={subscriptions} />
        </motion.div>

        {/* Search and Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Search subscriptions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 focus:border-teal-500 focus:ring-teal-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-slate-400" />
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px] h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={onAddSubscription}
              className="h-12 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white rounded-xl shadow-lg shadow-teal-500/30 transition-all duration-200 gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Subscription
            </Button>
          </div>
        </motion.div>

        {/* Subscriptions List */}
        {filteredSubscriptions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="bg-white dark:bg-slate-900 rounded-2xl p-12 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 text-center"
          >
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-slate-900 dark:text-white mb-2">
              {searchQuery || categoryFilter !== 'all'
                ? 'No subscriptions found'
                : 'No subscriptions yet'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              {searchQuery || categoryFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Start by adding your first subscription'}
            </p>
            {!searchQuery && categoryFilter === 'all' && (
              <Button
                onClick={onAddSubscription}
                className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white rounded-xl shadow-lg shadow-teal-500/30"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Your First Subscription
              </Button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubscriptions.map((subscription, index) => (
              <motion.div
                key={subscription.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.05, duration: 0.4 }}
              >
                <SubscriptionCard
                  subscription={subscription}
                  onClick={() => onViewDetail(subscription)}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
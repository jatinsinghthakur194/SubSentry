import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Subscription } from '../App';
import {
  ArrowLeft,
  Edit,
  Trash2,
  DollarSign,
  Calendar,
  Bell,
  Mail,
  Smartphone,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';

interface SubscriptionDetailProps {
  subscription: Subscription;
  onBack: () => void;
  onEdit: () => void;
  onDelete: (id: string) => void;
  onUpdate: (subscription: Subscription) => void;
}

export function SubscriptionDetail({
  subscription,
  onBack,
  onEdit,
  onDelete,
  onUpdate,
}: SubscriptionDetailProps) {
  const [alerts, setAlerts] = useState(subscription.alerts);

  const getDaysUntilRenewal = () => {
    const today = new Date();
    // Normalize today to start of day (midnight)
    today.setHours(0, 0, 0, 0);
    
    const renewalDate = new Date(subscription.renewalDate);
    // Normalize renewal date to start of day (midnight)
    renewalDate.setHours(0, 0, 0, 0);
    
    const diffTime = renewalDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntil = getDaysUntilRenewal();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleAlertToggle = (alertType: keyof typeof alerts) => {
    const updatedAlerts = { ...alerts, [alertType]: !alerts[alertType] };
    setAlerts(updatedAlerts);
    onUpdate({ ...subscription, alerts: updatedAlerts });
  };

  const getYearlyTotal = () => {
    const monthlyPrice =
      subscription.billingCycle === 'monthly'
        ? subscription.price
        : subscription.billingCycle === 'yearly'
        ? subscription.price / 12
        : subscription.price / 3;
    return monthlyPrice * 12;
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="mb-8">
            <Button
              onClick={onBack}
              variant="ghost"
              className="mb-4 -ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Button>
          </div>

          {/* Subscription Info Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg text-2xl"
                  style={{ backgroundColor: subscription.color }}
                >
                  {subscription.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-slate-900 dark:text-white mb-1">
                    {subscription.name}
                  </h1>
                  <p className="text-slate-500 dark:text-slate-400">
                    {subscription.category}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={onEdit}
                  variant="outline"
                  className="rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="rounded-xl border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete subscription?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently remove {subscription.name} from your
                        tracked subscriptions. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onDelete(subscription.id)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            {/* Renewal Countdown */}
            <div
              className={`p-6 rounded-2xl mb-6 ${
                daysUntil <= 3
                  ? 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900'
                  : daysUntil <= 7
                  ? 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900'
                  : 'bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={`mb-2 ${
                      daysUntil <= 3
                        ? 'text-red-600 dark:text-red-400'
                        : daysUntil <= 7
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-teal-600 dark:text-teal-400'
                    }`}
                  >
                    Next Renewal
                  </p>
                  <h2
                    className={`mb-1 ${
                      daysUntil <= 3
                        ? 'text-red-900 dark:text-red-200'
                        : daysUntil <= 7
                        ? 'text-amber-900 dark:text-amber-200'
                        : 'text-teal-900 dark:text-teal-200'
                    }`}
                  >
                    {formatDate(subscription.renewalDate)}
                  </h2>
                  <p
                    className={`${
                      daysUntil <= 3
                        ? 'text-red-700 dark:text-red-300'
                        : daysUntil <= 7
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-teal-700 dark:text-teal-300'
                    }`}
                  >
                    {daysUntil === 0
                      ? 'Renews today'
                      : daysUntil === 1
                      ? 'Renews tomorrow'
                      : daysUntil < 0
                      ? `Overdue by ${Math.abs(daysUntil)} ${Math.abs(daysUntil) === 1 ? 'day' : 'days'}`
                      : `Renews in ${daysUntil} ${daysUntil === 1 ? 'day' : 'days'}`}
                  </p>
                </div>
                <div
                  className={`w-24 h-24 rounded-full flex flex-col items-center justify-center ${
                    daysUntil <= 3
                      ? 'bg-red-200 dark:bg-red-900'
                      : daysUntil <= 7
                      ? 'bg-amber-200 dark:bg-amber-900'
                      : 'bg-teal-200 dark:bg-teal-900'
                  }`}
                >
                  <span
                    className={`text-3xl ${
                      daysUntil <= 3
                        ? 'text-red-900 dark:text-red-100'
                        : daysUntil <= 7
                        ? 'text-amber-900 dark:text-amber-100'
                        : 'text-teal-900 dark:text-teal-100'
                    }`}
                  >
                    {daysUntil < 0 ? Math.abs(daysUntil) : daysUntil}
                  </span>
                  <span
                    className={`${
                      daysUntil <= 3
                        ? 'text-red-700 dark:text-red-300'
                        : daysUntil <= 7
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-teal-700 dark:text-teal-300'
                    }`}
                  >
                    {daysUntil < 0 ? 'days overdue' : daysUntil === 1 ? 'day' : 'days'}
                  </span>
                </div>
              </div>
            </div>

            {/* Price Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
                  <DollarSign className="w-4 h-4" />
                  <span>Price</span>
                </div>
                <p className="text-slate-900 dark:text-white">
                  ${subscription.price.toFixed(2)}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>Billing Cycle</span>
                </div>
                <p className="text-slate-900 dark:text-white capitalize">
                  {subscription.billingCycle}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>Yearly Total</span>
                </div>
                <p className="text-slate-900 dark:text-white">
                  ${getYearlyTotal().toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Smart Alerts */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <h2 className="text-slate-900 dark:text-white">Smart Alerts</h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Configure renewal reminders
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <Label htmlFor="alert-1day" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="text-slate-900 dark:text-white">1 Day Before</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Last chance reminder
                      </p>
                    </div>
                  </div>
                </Label>
                <Switch
                  id="alert-1day"
                  checked={alerts.oneDayBefore}
                  onCheckedChange={() => handleAlertToggle('oneDayBefore')}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <Label htmlFor="alert-3day" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="text-slate-900 dark:text-white">3 Days Before</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Time to decide
                      </p>
                    </div>
                  </div>
                </Label>
                <Switch
                  id="alert-3day"
                  checked={alerts.threeDaysBefore}
                  onCheckedChange={() => handleAlertToggle('threeDaysBefore')}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <Label htmlFor="alert-7day" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="text-slate-900 dark:text-white">7 Days Before</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Early heads up
                      </p>
                    </div>
                  </div>
                </Label>
                <Switch
                  id="alert-7day"
                  checked={alerts.sevenDaysBefore}
                  onCheckedChange={() => handleAlertToggle('sevenDaysBefore')}
                />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <h3 className="text-slate-900 dark:text-white mb-4">
                Notification Channels
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                  <Label htmlFor="email-notif" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                      <span className="text-slate-900 dark:text-white">
                        Email Notifications
                      </span>
                    </div>
                  </Label>
                  <Switch
                    id="email-notif"
                    checked={alerts.emailNotifications}
                    onCheckedChange={() => handleAlertToggle('emailNotifications')}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                  <Label htmlFor="push-notif" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Smartphone className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                      <span className="text-slate-900 dark:text-white">
                        Push Notifications
                      </span>
                    </div>
                  </Label>
                  <Switch
                    id="push-notif"
                    checked={alerts.pushNotifications}
                    onCheckedChange={() => handleAlertToggle('pushNotifications')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800">
            <h2 className="text-slate-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start h-12 rounded-xl border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    <Trash2 className="w-5 h-5 mr-3" />
                    Cancel subscription
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel subscription?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently remove {subscription.name} from your
                      tracked subscriptions. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(subscription.id)}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Cancel Subscription
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
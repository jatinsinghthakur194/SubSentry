import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Subscription } from '../App';
import { ArrowLeft, Save, Calendar as CalendarIcon } from 'lucide-react';

interface AddSubscriptionProps {
  onBack: () => void;
  onSave: (subscription: Subscription) => void;
  onUpdate: (subscription: Subscription) => void;
  subscription?: Subscription | null;
}

const CATEGORIES = [
  'Entertainment',
  'Productivity',
  'Development',
  'Cloud Storage',
  'Music',
  'News',
  'Fitness',
  'Education',
  'Other',
];

const COLORS = [
  '#14b8a6',
  '#3b82f6',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#10b981',
  '#ef4444',
  '#06b6d4',
];

export function AddSubscription({
  onBack,
  onSave,
  onUpdate,
  subscription,
}: AddSubscriptionProps) {
  const [name, setName] = useState(subscription?.name || '');
  const [category, setCategory] = useState(subscription?.category || '');
  const [price, setPrice] = useState(subscription?.price.toString() || '');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly' | 'quarterly'>(
    subscription?.billingCycle || 'monthly'
  );
  const [renewalDate, setRenewalDate] = useState(subscription?.renewalDate || '');
  const [selectedColor, setSelectedColor] = useState(
    subscription?.color || COLORS[0]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const subscriptionData: Subscription = {
      id: subscription?.id || Date.now().toString(),
      name,
      category,
      price: parseFloat(price),
      currency: 'USD',
      billingCycle,
      renewalDate,
      color: selectedColor,
      alerts: subscription?.alerts || {
        oneDayBefore: true,
        threeDaysBefore: true,
        sevenDaysBefore: false,
        emailNotifications: true,
        pushNotifications: false,
      },
    };

    if (subscription) {
      onUpdate(subscriptionData);
    } else {
      onSave(subscriptionData);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <h1 className="text-slate-900 dark:text-white mb-2">
              {subscription ? 'Edit Subscription' : 'Add New Subscription'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              {subscription
                ? 'Update your subscription details'
                : 'Keep track of your recurring payments'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800 space-y-6">
              {/* Subscription Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-700 dark:text-slate-300">
                  Subscription Name
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Netflix, Spotify"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 focus:border-teal-500 focus:ring-teal-500"
                  required
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-slate-700 dark:text-slate-300">
                  Category
                </Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger className="h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price and Billing Cycle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-slate-700 dark:text-slate-300">
                    Price (USD)
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 focus:border-teal-500 focus:ring-teal-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="billing" className="text-slate-700 dark:text-slate-300">
                    Billing Cycle
                  </Label>
                  <Select
                    value={billingCycle}
                    onValueChange={(value: 'monthly' | 'yearly' | 'quarterly') =>
                      setBillingCycle(value)
                    }
                  >
                    <SelectTrigger className="h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Renewal Date */}
              <div className="space-y-2">
                <Label htmlFor="renewalDate" className="text-slate-700 dark:text-slate-300">
                  Next Renewal Date
                </Label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                  <Input
                    id="renewalDate"
                    type="date"
                    value={renewalDate}
                    onChange={(e) => setRenewalDate(e.target.value)}
                    className="pl-10 h-12 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 focus:border-teal-500 focus:ring-teal-500"
                    required
                  />
                </div>
              </div>

              {/* Color Selection */}
              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300">Icon Color</Label>
                <div className="flex gap-3 flex-wrap">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`w-12 h-12 rounded-xl transition-all ${
                        selectedColor === color
                          ? 'ring-2 ring-offset-2 ring-teal-500 scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    >
                      {selectedColor === color && (
                        <span className="text-white text-xl">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  onClick={onBack}
                  variant="outline"
                  className="flex-1 h-12 rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 h-12 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white rounded-xl shadow-lg shadow-teal-500/30 transition-all duration-200"
                >
                  <Save className="w-5 h-5 mr-2" />
                  {subscription ? 'Update' : 'Save'} Subscription
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

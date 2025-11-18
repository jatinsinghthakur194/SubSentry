import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Subscription } from '../App';
import { TrendingUp } from 'lucide-react';

interface SpendingChartProps {
  subscriptions: Subscription[];
}

export function SpendingChart({ subscriptions }: SpendingChartProps) {
  const chartData = useMemo(() => {
    // Generate last 6 months data
    const months = [];
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });

      // Calculate spending for this month
      const spending = subscriptions.reduce((total, sub) => {
        const monthlyPrice =
          sub.billingCycle === 'monthly'
            ? sub.price
            : sub.billingCycle === 'yearly'
            ? sub.price / 12
            : sub.price / 3;
        return total + monthlyPrice;
      }, 0);

      months.push({
        month: monthName,
        spending: Number(spending.toFixed(2)),
      });
    }

    return months;
  }, [subscriptions]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-slate-900 dark:text-white mb-1">Monthly Spending</h3>
          <p className="text-slate-500 dark:text-slate-400">Last 6 months</p>
        </div>
        <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-teal-600 dark:text-teal-400" />
        </div>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
          <XAxis
            dataKey="month"
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '8px 12px',
            }}
            formatter={(value: number) => [`$${value.toFixed(2)}`, 'Spending']}
            cursor={{ fill: 'rgba(20, 184, 166, 0.1)' }}
          />
          <Bar dataKey="spending" fill="url(#colorSpending)" radius={[8, 8, 0, 0]} />
          <defs>
            <linearGradient id="colorSpending" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity={1} />
              <stop offset="100%" stopColor="#0d9488" stopOpacity={1} />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

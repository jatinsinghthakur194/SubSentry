import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Subscription } from '../App';
import { PieChartIcon } from 'lucide-react';

interface CategoryBreakdownProps {
  subscriptions: Subscription[];
}

const COLORS = ['#14b8a6', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#10b981'];

export function CategoryBreakdown({ subscriptions }: CategoryBreakdownProps) {
  const chartData = useMemo(() => {
    const categoryTotals: { [key: string]: number } = {};

    subscriptions.forEach((sub) => {
      const monthlyPrice =
        sub.billingCycle === 'monthly'
          ? sub.price
          : sub.billingCycle === 'yearly'
          ? sub.price / 12
          : sub.price / 3;

      if (categoryTotals[sub.category]) {
        categoryTotals[sub.category] += monthlyPrice;
      } else {
        categoryTotals[sub.category] = monthlyPrice;
      }
    });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }));
  }, [subscriptions]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-slate-900 dark:text-white mb-1">Category Breakdown</h3>
          <p className="text-slate-500 dark:text-slate-400">Monthly spending by category</p>
        </div>
        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
          <PieChartIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
      </div>

      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '8px 12px',
              }}
              formatter={(value: number) => `$${value.toFixed(2)}`}
            />
            <Legend
              wrapperStyle={{ fontSize: '14px' }}
              iconType="circle"
              formatter={(value) => <span className="text-slate-600 dark:text-slate-400">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[250px] flex items-center justify-center">
          <p className="text-slate-400 dark:text-slate-500">No data available</p>
        </div>
      )}
    </div>
  );
}

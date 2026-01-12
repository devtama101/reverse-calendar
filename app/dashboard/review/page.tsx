'use client';

import { useState, useEffect } from 'react';
import { format, startOfWeek, endOfWeek, differenceInMinutes } from 'date-fns';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface BudgetData {
  category: {
    id: string;
    name: string;
    color: string;
    icon: string;
  };
  budgetMinutes: number;
  actualMinutes: number;
  budgetId: string | null;
}

interface TimeEntry {
  id: string;
  description: string;
  startTime: string;
  endTime: string;
  duration: number;
  category: {
    id: string;
    name: string;
    color: string;
    icon: string;
  };
}

export default function ReviewPage() {
  const [budgets, setBudgets] = useState<BudgetData[]>([]);
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  useEffect(() => {
    fetchData();
  }, [weekStart]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [budgetsRes, entriesRes] = await Promise.all([
        fetch(`/api/budgets?weekStart=${weekStart.toISOString()}`),
        fetch(`/api/time-entries?startDate=${weekStart.toISOString()}&endDate=${endOfWeek(weekStart, { weekStartsOn: 1 }).toISOString()}`),
      ]);

      if (budgetsRes.ok) {
        const budgetsData = await budgetsRes.json();
        setBudgets(budgetsData.budgets);
      }

      if (entriesRes.ok) {
        const entriesData = await entriesRes.json();
        setEntries(entriesData.entries);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const navigateWeek = (direction: number) => {
    const newWeek = new Date(weekStart);
    newWeek.setDate(newWeek.getDate() + direction * 7);
    setWeekStart(startOfWeek(newWeek, { weekStartsOn: 1 }));
  };

  // Prepare chart data
  const chartData = budgets.map((b) => ({
    name: b.category.name,
    icon: b.category.icon,
    budget: Math.round(b.budgetMinutes / 60),
    actual: Math.round(b.actualMinutes / 60),
    color: b.category.color,
  }));

  // Calculate insights
  const totalBudget = budgets.reduce((sum, b) => sum + b.budgetMinutes, 0);
  const totalActual = budgets.reduce((sum, b) => sum + b.actualMinutes, 0);

  const overBudgetCategories = budgets.filter(
    (b) => b.budgetMinutes > 0 && b.actualMinutes > b.budgetMinutes
  );

  const underBudgetCategories = budgets.filter(
    (b) => b.budgetMinutes > 0 && b.actualMinutes < b.budgetMinutes
  );

  // Find best day
  const dayTotals: { [key: string]: number } = {};
  entries.forEach((entry) => {
    const day = format(new Date(entry.startTime), 'EEEE');
    dayTotals[day] = (dayTotals[day] || 0) + entry.duration;
  });

  const bestDay = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0];

  // Calculate consistency score (how close to budget across all categories)
  const consistencyCategories = budgets.filter((b) => b.budgetMinutes > 0);
  let consistencyScore = 0;
  if (consistencyCategories.length > 0) {
    const totalVariance = consistencyCategories.reduce((sum, b) => {
      const variance = Math.abs(b.actualMinutes - b.budgetMinutes) / b.budgetMinutes;
      return sum + (1 - Math.min(variance, 1));
    }, 0);
    consistencyScore = Math.round((totalVariance / consistencyCategories.length) * 100);
  }

  // Get top time wasters
  const wastedCategory = budgets.find((b) => b.category.name === 'Wasted Time');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Weekly Review
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Compare your budget vs actual time
          </p>
        </div>
      </div>

      {/* Week Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigateWeek(-1)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            ← Previous
          </button>
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {format(weekStart, 'MMM d')} - {format(endOfWeek(weekStart, { weekStartsOn: 1 }), 'MMM d, yyyy')}
          </span>
          <button
            onClick={() => navigateWeek(1)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="text-3xl mb-2">📊</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {consistencyScore}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Consistency Score</div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="text-3xl mb-2">📅</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {bestDay ? bestDay[0] : '-'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Best day ({bestDay ? formatMinutes(bestDay[1]) : 'No data'})
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="text-3xl mb-2">📈</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatMinutes(totalActual)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                of {formatMinutes(totalBudget)} budgeted
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="text-3xl mb-2">⏰</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {wastedCategory ? formatMinutes(wastedCategory.actualMinutes) : '0m'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Wasted time</div>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Budget vs Actual (Hours)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                <XAxis
                  dataKey="name"
                  className="text-gray-600 dark:text-gray-400"
                  tickFormatter={(value, index) => chartData[index]?.icon || value}
                />
                <YAxis className="text-gray-600 dark:text-gray-400" />
                <Tooltip
                  formatter={(value: number | string | undefined) => [`${value ?? 0}h`, '']}
                  contentStyle={{
                    backgroundColor: 'rgb(31 41 55)',
                    border: '1px solid rgb(75 85 99)',
                    borderRadius: '0.5rem',
                  }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="budget" name="Budget" fill="#94a3b8" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-budget-${index}`} fill="#94a3b8" />
                  ))}
                </Bar>
                <Bar dataKey="actual" name="Actual" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-actual-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Over Budget */}
            {overBudgetCategories.length > 0 && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-red-800 dark:text-red-300 mb-4">
                  ⚠️ Over Budget Categories
                </h3>
                <ul className="space-y-3">
                  {overBudgetCategories.map((b) => (
                    <li key={b.category.id} className="text-red-700 dark:text-red-400">
                      <span className="font-medium">{b.category.icon} {b.category.name}</span>
                      <span className="ml-2">
                        took {formatMinutes(b.actualMinutes - b.budgetMinutes)} extra
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Under Budget */}
            {underBudgetCategories.length > 0 && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-green-800 dark:text-green-300 mb-4">
                  ✅ Under Budget Categories
                </h3>
                <ul className="space-y-3">
                  {underBudgetCategories.map((b) => (
                    <li key={b.category.id} className="text-green-700 dark:text-green-400">
                      <span className="font-medium">{b.category.icon} {b.category.name}</span>
                      <span className="ml-2">
                        saved {formatMinutes(b.budgetMinutes - b.actualMinutes)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Category Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Category Breakdown
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">Category</th>
                    <th className="text-right py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">Budget</th>
                    <th className="text-right py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">Actual</th>
                    <th className="text-right py-3 px-4 text-gray-600 dark:text-gray-400 font-medium">Variance</th>
                  </tr>
                </thead>
                <tbody>
                  {budgets.map((b) => {
                    const variance = b.budgetMinutes > 0
                      ? ((b.actualMinutes - b.budgetMinutes) / b.budgetMinutes) * 100
                      : 0;

                    return (
                      <tr key={b.category.id} className="border-b border-gray-200 dark:border-gray-700">
                        <td className="py-3 px-4">
                          <span className="mr-2">{b.category.icon}</span>
                          <span className="font-medium text-gray-900 dark:text-white">{b.category.name}</span>
                        </td>
                        <td className="text-right py-3 px-4 text-gray-600 dark:text-gray-400">
                          {b.budgetMinutes > 0 ? formatMinutes(b.budgetMinutes) : '-'}
                        </td>
                        <td className="text-right py-3 px-4 text-gray-900 dark:text-white">
                          {formatMinutes(b.actualMinutes)}
                        </td>
                        <td className={`text-right py-3 px-4 font-medium ${
                          variance > 20 ? 'text-red-600' : variance < 0 ? 'text-green-600' : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          {b.budgetMinutes > 0 ? `${variance > 0 ? '+' : ''}${Math.round(variance)}%` : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { format, startOfWeek, endOfWeek } from 'date-fns';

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

export default function BudgetPage() {
  const [budgets, setBudgets] = useState<BudgetData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  useEffect(() => {
    fetchBudgets();
  }, [weekStart]);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/budgets?weekStart=${weekStart.toISOString()}`);
      if (response.ok) {
        const data = await response.json();
        setBudgets(data.budgets);
      }
    } catch (error) {
      console.error('Error fetching budgets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBudgetChange = (categoryId: string, hours: number) => {
    setBudgets(
      budgets.map((b) =>
        b.category.id === categoryId
          ? { ...b, budgetMinutes: Math.round(hours * 60) }
          : b
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weekStart: weekStart.toISOString(),
          budgets: budgets.map((b) => ({
            categoryId: b.category.id,
            budgetMinutes: b.budgetMinutes,
          })),
        }),
      });

      if (response.ok) {
        setMessage('Budgets saved successfully!');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error saving budgets:', error);
      setMessage('Failed to save budgets');
    } finally {
      setSaving(false);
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

  const getVariancePercent = (budget: number, actual: number) => {
    if (budget === 0) return 0;
    return Math.round(((actual - budget) / budget) * 100);
  };

  const getVarianceColor = (budget: number, actual: number) => {
    if (budget === 0) return 'text-gray-500';
    const variance = getVariancePercent(budget, actual);
    if (variance > 20) return 'text-red-600';
    if (variance > 0) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Weekly Budget
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Set time goals for each category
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

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg ${
          message.includes('success')
            ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300'
            : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
        }`}>
          {message}
        </div>
      )}

      {/* Budgets */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading budgets...</div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 divide-y divide-gray-200 dark:divide-gray-700">
          {budgets.map((budget) => {
            const budgetHours = budget.budgetMinutes / 60;
            const variancePercent = getVariancePercent(budget.budgetMinutes, budget.actualMinutes);
            const varianceColor = getVarianceColor(budget.budgetMinutes, budget.actualMinutes);

            return (
              <div key={budget.category.id} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{budget.category.icon}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {budget.category.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Tracked: {formatMinutes(budget.actualMinutes)}
                      </p>
                    </div>
                  </div>
                  {budget.budgetMinutes > 0 && (
                    <div className={`text-sm font-medium ${varianceColor}`}>
                      {variancePercent > 0 ? '+' : ''}{variancePercent}% variance
                    </div>
                  )}
                </div>

                {/* Budget Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Weekly Budget (hours)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={budgetHours || ''}
                      onChange={(e) => handleBudgetChange(budget.category.id, parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="0"
                    />
                  </div>

                  {/* Progress Bar */}
                  <div className="flex items-center">
                    <div className="w-full">
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                        <span>Budget Progress</span>
                        <span>
                          {budget.budgetMinutes > 0
                            ? `${Math.round((budget.actualMinutes / budget.budgetMinutes) * 100)}%`
                            : 'No budget set'}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div
                          className="h-3 rounded-full transition-all"
                          style={{
                            width: budget.budgetMinutes > 0
                              ? `${Math.min(100, (budget.actualMinutes / budget.budgetMinutes) * 100)}%`
                              : '0%',
                            backgroundColor: budget.category.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Variance Badge */}
                {budget.budgetMinutes > 0 && budget.actualMinutes > 0 && (
                  <div className="mt-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {budget.actualMinutes > budget.budgetMinutes
                        ? `⚠️ Over budget by ${formatMinutes(budget.actualMinutes - budget.budgetMinutes)}`
                        : budget.actualMinutes < budget.budgetMinutes
                        ? `✅ Under budget by ${formatMinutes(budget.budgetMinutes - budget.actualMinutes)}`
                        : '✅ Exactly on budget!'
                      }
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors"
        >
          {saving ? 'Saving...' : 'Save Budgets'}
        </button>
      </div>
    </div>
  );
}

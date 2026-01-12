'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { format, startOfWeek, endOfWeek } from 'date-fns';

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

interface CategoryStats {
  category: {
    id: string;
    name: string;
    color: string;
    icon: string;
  };
  totalMinutes: number;
  entryCount: number;
}

export default function DashboardPage() {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  useEffect(() => {
    fetchDashboardData();
  }, [weekStart]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });

      const response = await fetch(
        `/api/time-entries?startDate=${weekStart.toISOString()}&endDate=${weekEnd.toISOString()}`
      );

      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries);

        // Calculate category stats
        const stats: { [key: string]: CategoryStats } = {};
        data.entries.forEach((entry: TimeEntry) => {
          if (!stats[entry.category.id]) {
            stats[entry.category.id] = {
              category: entry.category,
              totalMinutes: 0,
              entryCount: 0,
            };
          }
          stats[entry.category.id].totalMinutes += entry.duration;
          stats[entry.category.id].entryCount += 1;
        });

        setCategoryStats(Object.values(stats).sort((a, b) => b.totalMinutes - a.totalMinutes));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  const goToToday = () => {
    setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  const isCurrentWeek = () => {
    const currentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    return weekStart.getTime() === currentWeekStart.getTime();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track where your time goes
          </p>
        </div>
        <Link
          href="/dashboard/log-time"
          className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          <span className="mr-2">⏱️</span>
          Log Time
        </Link>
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
          <div className="text-center">
            <button
              onClick={goToToday}
              className={`text-sm font-medium transition-colors ${
                isCurrentWeek()
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              {format(weekStart, 'MMM d')} - {format(endOfWeek(weekStart, { weekStartsOn: 1 }), 'MMM d, yyyy')}
              {!isCurrentWeek() && ' (Click for today)'}
            </button>
          </div>
          <button
            onClick={() => navigateWeek(1)}
            disabled={isCurrentWeek()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="text-3xl mb-2">📝</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {entries.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Entries this week</div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="text-3xl mb-2">⏰</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatMinutes(entries.reduce((sum, e) => sum + e.duration, 0))}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total time tracked</div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="text-3xl mb-2">🏆</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {categoryStats[0]?.category.name || '-'}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Top category</div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="text-3xl mb-2">📊</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {categoryStats.length}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Categories used</div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Time by Category
        </h2>
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : categoryStats.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No time entries for this week.</p>
            <Link href="/dashboard/log-time" className="text-blue-600 hover:underline mt-2 inline-block">
              Log your first entry →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {categoryStats.map((stat) => {
              const totalWeekMinutes = entries.reduce((sum, e) => sum + e.duration, 0);
              const percentage = totalWeekMinutes > 0 ? (stat.totalMinutes / totalWeekMinutes) * 100 : 0;

              return (
                <div key={stat.category.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-900 dark:text-white">
                      <span className="mr-2">{stat.category.icon}</span>
                      {stat.category.name}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {formatMinutes(stat.totalMinutes)} ({Math.round(percentage)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: stat.category.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Entries */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Recent Entries
          </h2>
          <Link
            href="/dashboard/entries"
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : entries.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No entries yet. Start tracking your time!
          </div>
        ) : (
          <div className="space-y-3">
            {entries.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.category.color }}
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{entry.description}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {entry.category.icon} {entry.category.name} • {format(new Date(entry.startTime), 'MMM d, h:mm a')}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatMinutes(entry.duration)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

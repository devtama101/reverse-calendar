import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home",
  description: "Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights to improve your productivity. Sign up for free and start tracking your time today.",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <header className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Reverse Calendar
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Track where your time actually goes. Set weekly budgets and see how you spend your time.
          </p>
        </header>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-16 max-w-5xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="text-4xl mb-4">⏱️</div>
            <h3 className="text-xl font-semibold mb-2 dark:text-white">Quick Time Entry</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Log activities in seconds with start/end time, category, and description.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-2 dark:text-white">Weekly Budgets</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Set time budgets per category and see how you compare each week.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="text-4xl mb-4">📈</div>
            <h3 className="text-xl font-semibold mb-2 dark:text-white">Visual Insights</h3>
            <p className="text-gray-600 dark:text-gray-300">
              See charts comparing budgeted vs actual time with detailed insights.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <div className="inline-flex flex-col sm:flex-row gap-4">
            <Link
              href="/auth/register"
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/auth/login"
              className="px-8 py-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-lg shadow-lg transition-colors border border-gray-200 dark:border-gray-700"
            >
              Sign In
            </Link>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Demo account: demo@example.com / demo123
          </p>
        </div>
      </div>
    </div>
  );
}

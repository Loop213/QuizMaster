import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import StatCard from '../components/StatCard.jsx';
import { formatDate } from '../utils/format.js';

function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/users/history');
        setDashboard(data);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard..." />;
  }

  return (
    <div className="space-y-6">
      <section className="glass-card p-8">
        <p className="soft-label">User Dashboard</p>
        <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Track your quiz performance</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Review attempt history, compare your best result, and head back into the next quiz when you are ready.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Attempts" value={dashboard.stats.totalAttempts} tone="teal" />
        <StatCard label="Average Score" value={`${dashboard.stats.averageScore}%`} tone="orange" />
        <StatCard label="Best Score" value={`${dashboard.stats.bestScore}%`} tone="sky" />
      </section>

      <section className="glass-card p-6">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Attempt History</h3>
          <div className="flex gap-3">
            <Link className="btn-secondary px-4 py-2" to="/profile">
              Profile
            </Link>
            <Link className="btn-secondary px-4 py-2" to="/">
              Browse Quizzes
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          {dashboard.attempts.map((attempt) => (
            <Link
              key={attempt._id}
              to={`/results/${attempt._id}`}
              className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/80 p-5 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900/60 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{attempt.quizId?.title || 'Quiz removed'}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {attempt.quizId?.category} • {attempt.quizId?.difficulty} • {formatDate(attempt.submittedAt)}
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                <div className="rounded-2xl bg-teal-100 px-4 py-2 font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-200">
                  {attempt.percentage}%
                </div>
                <div className="rounded-2xl bg-slate-100 px-4 py-2 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {attempt.score}/{attempt.totalQuestions}
                </div>
              </div>
            </Link>
          ))}
          {!dashboard.attempts.length && (
            <div className="rounded-3xl bg-slate-100/70 p-6 text-center text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
              No attempts yet. Your completed quizzes will appear here.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;

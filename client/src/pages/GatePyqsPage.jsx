import { Filter, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import GateQuizCard from '../components/GateQuizCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const initialFilters = {
  year: '',
  subject: '',
  difficulty: '',
};

function GatePyqsPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGateData = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams(
          Object.entries(filters).filter(([, value]) => value)
        ).toString();

        const [quizResponse, leaderboardResponse] = await Promise.all([
          api.get(`/gate-quizzes${query ? `?${query}` : ''}`),
          api.get('/gate-quizzes/leaderboard'),
        ]);

        setQuizzes(quizResponse.data);
        setLeaderboard(leaderboardResponse.data);
      } finally {
        setLoading(false);
      }
    };

    loadGateData();
  }, [filters]);

  const years = useMemo(
    () => [...new Set(quizzes.map((quiz) => quiz.year))].sort((a, b) => b - a),
    [quizzes]
  );

  if (loading) {
    return <LoadingSpinner text="Loading GATE PYQs..." />;
  }

  return (
    <div className="space-y-8">
      <section className="glass-card overflow-hidden p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
          <div className="space-y-5">
            <p className="soft-label">GATE Previous Year Questions</p>
            <h2 className="max-w-3xl text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Practice subject-wise GATE PYQs with timed quizzes, answer explanations, and accuracy tracking.
            </h2>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Filter by year and subject, solve real exam-style MCQs, and review detailed explanations after submission to strengthen your GATE preparation.
            </p>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-2xl shadow-slate-900/20">
              <p className="soft-label text-slate-400">Available PYQ Sets</p>
              <p className="mt-3 text-3xl font-black">{quizzes.length}</p>
              <p className="mt-2 text-sm text-slate-300">Subject-year quiz sets ready to attempt</p>
            </div>
            <div className="rounded-[2rem] bg-white/80 p-6 dark:bg-slate-900/80">
              <p className="soft-label">Top GATE Score</p>
              <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                {leaderboard[0]?.user || 'No attempts yet'}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {leaderboard[0]
                  ? `${leaderboard[0].percentage}% on ${leaderboard[0].quizTitle}`
                  : 'Leaderboard updates after the first GATE attempt.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <Filter size={18} className="text-teal-600" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Filter GATE quizzes</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <select
            className="input-field"
            value={filters.year}
            onChange={(event) => setFilters((current) => ({ ...current, year: event.target.value }))}
          >
            <option value="">All years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <select
            className="input-field"
            value={filters.subject}
            onChange={(event) => setFilters((current) => ({ ...current, subject: event.target.value }))}
          >
            <option value="">All subjects</option>
            <option value="CN">Computer Networks</option>
            <option value="OS">Operating Systems</option>
            <option value="DBMS">DBMS</option>
          </select>
          <select
            className="input-field"
            value={filters.difficulty}
            onChange={(event) => setFilters((current) => ({ ...current, difficulty: event.target.value }))}
          >
            <option value="">All difficulty levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6 md:grid-cols-2">
          {quizzes.map((quiz) => (
            <GateQuizCard key={quiz._id} quiz={quiz} />
          ))}
          {!quizzes.length && (
            <div className="glass-card p-8 text-center text-slate-600 dark:text-slate-300">
              No GATE quizzes matched your filters.
            </div>
          )}
        </div>

        <aside className="glass-card h-fit p-6">
          <div className="mb-5 flex items-center gap-3">
            <Trophy size={18} className="text-orange-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">GATE Leaderboard</h3>
          </div>
          <div className="space-y-4">
            {leaderboard.map((entry) => (
              <div key={`${entry.user}-${entry.rank}`} className="rounded-2xl bg-slate-100/80 p-4 dark:bg-slate-800/80">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-slate-900 dark:text-white">
                    #{entry.rank} {entry.user}
                  </p>
                  <p className="text-sm font-semibold text-teal-600 dark:text-teal-300">{entry.percentage}%</p>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {entry.quizTitle} • {entry.subject}
                </p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}

export default GatePyqsPage;

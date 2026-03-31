import { Filter, Sparkles, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import QuizCard from '../components/QuizCard.jsx';

const defaultFilters = {
  search: '',
  category: '',
  difficulty: '',
};

function HomePage() {
  const [quizzes, setQuizzes] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams(
          Object.entries(filters).filter(([, value]) => value)
        ).toString();

        const [quizResponse, leaderboardResponse] = await Promise.all([
          api.get(`/quizzes${query ? `?${query}` : ''}`),
          api.get('/quizzes/leaderboard'),
        ]);

        setQuizzes(quizResponse.data);
        setLeaderboard(leaderboardResponse.data);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, [filters]);

  if (loading) {
    return <LoadingSpinner text="Loading quizzes and leaderboard..." />;
  }

  return (
    <div className="space-y-8">
      <section className="glass-card overflow-hidden p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
          <div className="space-y-5">
            <p className="soft-label">Practice. Track. Improve.</p>
            <h2 className="max-w-3xl text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Build confidence with timed quizzes, instant feedback, and clean progress insights.
            </h2>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              QuizMaster helps learners take category-wise tests, review correct answers, climb the leaderboard, and revisit attempt history from a single responsive platform.
            </p>
            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl bg-teal-100 px-4 py-3 text-sm font-semibold text-teal-800 dark:bg-teal-900/40 dark:text-teal-200">
                One question at a time
              </div>
              <div className="rounded-2xl bg-orange-100 px-4 py-3 text-sm font-semibold text-orange-800 dark:bg-orange-900/40 dark:text-orange-200">
                Auto-submit timer
              </div>
              <div className="rounded-2xl bg-sky-100 px-4 py-3 text-sm font-semibold text-sky-800 dark:bg-sky-900/40 dark:text-sky-200">
                Admin quiz builder
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-2xl shadow-slate-900/20">
              <Sparkles className="mb-4 text-orange-300" />
              <p className="soft-label text-slate-400">Featured Focus</p>
              <p className="mt-3 text-3xl font-black">{quizzes.length}</p>
              <p className="mt-2 text-sm text-slate-300">Published quizzes available right now</p>
            </div>
            <div className="rounded-[2rem] bg-white/80 p-6 dark:bg-slate-900/80">
              <Trophy className="mb-4 text-teal-600 dark:text-teal-300" />
              <p className="soft-label">Top Performer</p>
              <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                {leaderboard[0]?.user || 'No attempts yet'}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {leaderboard[0] ? `${leaderboard[0].percentage}% on ${leaderboard[0].quizTitle}` : 'The first ranked score will appear here.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <Filter size={18} className="text-teal-600" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Find the right quiz</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <input
            className="input-field"
            placeholder="Search by title"
            value={filters.search}
            onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
          />
          <input
            className="input-field"
            placeholder="Filter by category"
            value={filters.category}
            onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}
          />
          <select
            className="input-field"
            value={filters.difficulty}
            onChange={(event) => setFilters((current) => ({ ...current, difficulty: event.target.value }))}
          >
            <option value="">All difficulty levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6 md:grid-cols-2">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
          {!quizzes.length && (
            <div className="glass-card p-8 text-center text-slate-600 dark:text-slate-300">
              No quizzes matched your current filters.
            </div>
          )}
        </div>

        <aside className="glass-card h-fit p-6">
          <div className="mb-5 flex items-center gap-3">
            <Trophy size={18} className="text-orange-500" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Leaderboard</h3>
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
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{entry.quizTitle}</p>
              </div>
            ))}
            {!leaderboard.length && (
              <p className="text-sm text-slate-500 dark:text-slate-400">Attempts will populate this section automatically.</p>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}

export default HomePage;

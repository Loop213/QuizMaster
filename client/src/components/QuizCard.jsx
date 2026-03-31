import { Clock3, Layers3, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

function QuizCard({ quiz }) {
  const { isAuthenticated } = useAuth();

  return (
    <article className="glass-card flex h-full flex-col justify-between p-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/50 dark:text-teal-200">
            {quiz.category}
          </span>
          <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-200">
            {quiz.difficulty}
          </span>
        </div>

        <div>
          <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{quiz.title}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{quiz.description}</p>
        </div>

        <div className="grid gap-3 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-100/80 p-3 dark:bg-slate-800/80">
            <Clock3 size={16} className="mb-2 text-teal-600" />
            <p>{quiz.timeLimit} min</p>
          </div>
          <div className="rounded-2xl bg-slate-100/80 p-3 dark:bg-slate-800/80">
            <Layers3 size={16} className="mb-2 text-orange-600" />
            <p>{quiz.questionCount || 0} questions</p>
          </div>
          <div className="rounded-2xl bg-slate-100/80 p-3 dark:bg-slate-800/80">
            <Trophy size={16} className="mb-2 text-sky-600" />
            <p>Leaderboard</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <Link className="btn-primary w-full" to={isAuthenticated ? `/quiz/${quiz._id}` : '/auth'}>
          {isAuthenticated ? 'Start Quiz' : 'Login to Attempt'}
        </Link>
      </div>
    </article>
  );
}

export default QuizCard;

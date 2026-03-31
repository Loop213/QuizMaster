import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const quizInitialState = {
  title: '',
  description: '',
  timeLimit: 10,
  category: 'General',
  difficulty: 'Beginner',
  isPublished: true,
};

const questionInitialState = {
  quizId: '',
  question: '',
  options: ['', '', '', ''],
  correctAnswer: '',
  order: 1,
};

function AdminDashboardPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [quizForm, setQuizForm] = useState(quizInitialState);
  const [questionForm, setQuestionForm] = useState(questionInitialState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    const [quizResponse, leaderboardResponse] = await Promise.all([
      api.get('/quizzes/admin/all'),
      api.get('/quizzes/leaderboard'),
    ]);

    setQuizzes(quizResponse.data);
    setLeaderboard(leaderboardResponse.data);
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        setLoading(true);
        await loadData();
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const handleCreateQuiz = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setMessage('');
      const { data } = await api.post('/quizzes', quizForm);
      setQuizForm(quizInitialState);
      setQuestionForm((current) => ({ ...current, quizId: current.quizId || data._id }));
      await loadData();
      setMessage('Quiz created successfully.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuestion = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setMessage('');
      await api.post(`/questions/${questionForm.quizId}`, {
        question: questionForm.question,
        options: questionForm.options.filter(Boolean),
        correctAnswer: questionForm.correctAnswer,
        order: Number(questionForm.order),
      });
      setQuestionForm(questionInitialState);
      setMessage('Question added successfully.');
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    await api.delete(`/quizzes/${quizId}`);
    await loadData();
    setMessage('Quiz deleted successfully.');
  };

  if (loading) {
    return <LoadingSpinner text="Loading admin workspace..." />;
  }

  return (
    <div className="space-y-6">
      <section className="glass-card p-8">
        <p className="soft-label">Admin Dashboard</p>
        <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Create quizzes and manage questions</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          This admin view lets you publish quizzes, add MCQs, and monitor top attempts from the leaderboard.
        </p>
      </section>

      {message && <div className="rounded-3xl bg-teal-100 px-5 py-4 text-sm font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-200">{message}</div>}

      <section className="grid gap-6 xl:grid-cols-2">
        <form className="glass-card space-y-4 p-6" onSubmit={handleCreateQuiz}>
          <div className="flex items-center gap-3">
            <Plus size={18} className="text-teal-600" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Create Quiz</h3>
          </div>
          <input className="input-field" placeholder="Quiz title" value={quizForm.title} onChange={(event) => setQuizForm((current) => ({ ...current, title: event.target.value }))} required />
          <textarea className="input-field min-h-32" placeholder="Description" value={quizForm.description} onChange={(event) => setQuizForm((current) => ({ ...current, description: event.target.value }))} required />
          <div className="grid gap-4 md:grid-cols-3">
            <input className="input-field" type="number" min="1" placeholder="Time limit" value={quizForm.timeLimit} onChange={(event) => setQuizForm((current) => ({ ...current, timeLimit: Number(event.target.value) }))} required />
            <input className="input-field" placeholder="Category" value={quizForm.category} onChange={(event) => setQuizForm((current) => ({ ...current, category: event.target.value }))} />
            <select className="input-field" value={quizForm.difficulty} onChange={(event) => setQuizForm((current) => ({ ...current, difficulty: event.target.value }))}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
            <input type="checkbox" checked={quizForm.isPublished} onChange={(event) => setQuizForm((current) => ({ ...current, isPublished: event.target.checked }))} />
            Publish immediately
          </label>
          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? 'Saving...' : 'Create Quiz'}
          </button>
        </form>

        <form className="glass-card space-y-4 p-6" onSubmit={handleAddQuestion}>
          <div className="flex items-center gap-3">
            <Plus size={18} className="text-orange-500" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add Question</h3>
          </div>
          <select className="input-field" value={questionForm.quizId} onChange={(event) => setQuestionForm((current) => ({ ...current, quizId: event.target.value }))} required>
            <option value="">Select a quiz</option>
            {quizzes.map((quiz) => (
              <option key={quiz._id} value={quiz._id}>
                {quiz.title}
              </option>
            ))}
          </select>
          <textarea className="input-field min-h-28" placeholder="Question text" value={questionForm.question} onChange={(event) => setQuestionForm((current) => ({ ...current, question: event.target.value }))} required />
          <div className="grid gap-3">
            {questionForm.options.map((option, index) => (
              <input
                key={index}
                className="input-field"
                placeholder={`Option ${index + 1}`}
                value={option}
                onChange={(event) =>
                  setQuestionForm((current) => ({
                    ...current,
                    options: current.options.map((item, optionIndex) => (optionIndex === index ? event.target.value : item)),
                  }))
                }
                required={index < 2}
              />
            ))}
          </div>
          <input className="input-field" placeholder="Correct answer (must match one option)" value={questionForm.correctAnswer} onChange={(event) => setQuestionForm((current) => ({ ...current, correctAnswer: event.target.value }))} required />
          <input className="input-field" type="number" min="1" placeholder="Question order" value={questionForm.order} onChange={(event) => setQuestionForm((current) => ({ ...current, order: Number(event.target.value) }))} required />
          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? 'Saving...' : 'Add Question'}
          </button>
        </form>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">All Quizzes</h3>
          <div className="mt-5 space-y-4">
            {quizzes.map((quiz) => (
              <div key={quiz._id} className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/80 p-5 dark:border-slate-700 dark:bg-slate-900/60 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{quiz.title}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {quiz.category} • {quiz.difficulty} • {quiz.timeLimit} min • {quiz.questionCount || 0} questions
                  </p>
                </div>
                <button type="button" onClick={() => handleDeleteQuiz(quiz._id)} className="btn-secondary text-red-600 dark:text-red-300">
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        <aside className="glass-card p-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Top Scores</h3>
          <div className="mt-5 space-y-4">
            {leaderboard.map((entry) => (
              <div key={`${entry.rank}-${entry.user}`} className="rounded-3xl bg-slate-100/80 p-4 dark:bg-slate-800/80">
                <p className="font-bold text-slate-900 dark:text-white">
                  #{entry.rank} {entry.user}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{entry.quizTitle}</p>
                <p className="mt-2 text-sm font-semibold text-teal-600 dark:text-teal-300">{entry.percentage}% score</p>
              </div>
            ))}
            {!leaderboard.length && <p className="text-sm text-slate-500 dark:text-slate-400">No attempts yet.</p>}
          </div>
        </aside>
      </section>
    </div>
  );
}

export default AdminDashboardPage;

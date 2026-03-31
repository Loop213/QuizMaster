import { CheckCircle2, CircleX, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import StatCard from '../components/StatCard.jsx';
import { formatDate } from '../utils/format.js';

function GateResultPage() {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAttempt = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/gate-quizzes/attempts/${attemptId}`);
        setAttempt(data);
      } finally {
        setLoading(false);
      }
    };

    loadAttempt();
  }, [attemptId]);

  if (loading) {
    return <LoadingSpinner text="Loading your GATE result..." />;
  }

  if (!attempt) {
    return <div className="glass-card p-8 text-center">GATE result not found.</div>;
  }

  return (
    <div className="space-y-6">
      <section className="glass-card p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="soft-label">GATE Result Summary</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">{attempt.quizId.title}</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Submitted on {formatDate(attempt.submittedAt)} • {attempt.quizId.subject} • {attempt.quizId.difficulty}
            </p>
          </div>
          <div className="rounded-[2rem] bg-slate-900 px-8 py-7 text-white dark:bg-white dark:text-slate-900">
            <Trophy className="mb-2 text-orange-300 dark:text-orange-500" />
            <p className="text-4xl font-black">{attempt.percentage}%</p>
            <p className="mt-2 text-sm opacity-80">Accuracy Percentage</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Correct Answers" value={`${attempt.correctAnswers}/${attempt.totalQuestions}`} tone="teal" />
        <StatCard label="Score" value={attempt.score} tone="orange" />
        <StatCard label="Time Used" value={`${Math.ceil(attempt.durationTaken / 60)} min`} tone="sky" />
      </section>

      <section className="space-y-4">
        {attempt.answers.map((answer, index) => (
          <article key={answer.questionId} className="glass-card p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="soft-label">Question {index + 1}</p>
                <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{answer.question}</h3>
              </div>
              {answer.isCorrect ? (
                <div className="inline-flex items-center gap-2 rounded-full bg-teal-100 px-4 py-2 text-sm font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-200">
                  <CheckCircle2 size={16} />
                  Correct
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-700 dark:bg-red-900/30 dark:text-red-200">
                  <CircleX size={16} />
                  Incorrect
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-3">
              {answer.options.map((option) => {
                const isSelected = answer.selectedAnswer === option;
                const isCorrect = answer.correctAnswer === option;
                return (
                  <div
                    key={option}
                    className={`rounded-2xl border px-4 py-3 text-sm ${
                      isCorrect
                        ? 'border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-950/40 dark:text-teal-100'
                        : isSelected
                          ? 'border-red-400 bg-red-50 text-red-800 dark:bg-red-950/30 dark:text-red-100'
                          : 'border-slate-200 bg-white/70 text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
                    }`}
                  >
                    {option}
                    {isSelected ? ' • Your answer' : ''}
                    {isCorrect ? ' • Correct answer' : ''}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-800 dark:bg-sky-950/30 dark:text-sky-200">
              <span className="font-bold">Explanation:</span> {answer.explanation}
            </div>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link className="btn-primary" to="/gate-pyqs">
          Practice More GATE PYQs
        </Link>
        <Link className="btn-secondary" to="/dashboard">
          View Dashboard
        </Link>
      </div>
    </div>
  );
}

export default GateResultPage;

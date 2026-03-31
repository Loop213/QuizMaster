import { ArrowLeft, ArrowRight, Clock3, Send } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useQuizTimer } from '../hooks/useQuizTimer.js';
import { formatTime } from '../utils/format.js';

function QuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState('');
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/quizzes/${quizId}/attempt`);

        if (data.hasAttempted && data.existingAttempt?._id) {
          navigate(`/results/${data.existingAttempt._id}`, { replace: true });
          return;
        }

        setQuiz(data);
        startedAtRef.current = Date.now();
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load quiz');
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [navigate, quizId]);

  const totalSeconds = (quiz?.timeLimit || 0) * 60;
  const isTimerRunning = !loading && Boolean(quiz) && !hasSubmitted;

  const submitQuiz = useCallback(async () => {
    if (!quiz || submitting || hasSubmitted) {
      return;
    }

    try {
      setSubmitting(true);
      setHasSubmitted(true);
      setError('');

      const payload = {
        quizId,
        durationTaken: Math.floor((Date.now() - startedAtRef.current) / 1000),
        answers: quiz.questions.map((question) => ({
          questionId: question._id,
          selectedAnswer: answers[question._id] || '',
        })),
      };

      const { data } = await api.post('/attempts', payload);
      navigate(`/results/${data._id}`, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to submit quiz');
      setHasSubmitted(false);
      setSubmitting(false);
    }
  }, [answers, hasSubmitted, navigate, quiz, quizId, submitting]);

  const secondsLeft = useQuizTimer(totalSeconds, submitQuiz, isTimerRunning);
  const isOneMinuteWarning = secondsLeft > 0 && secondsLeft <= 60;
  const isDisabled = submitting || hasSubmitted;

  const currentQuestion = quiz?.questions[currentQuestionIndex];
  const answeredCount = useMemo(
    () => Object.values(answers).filter(Boolean).length,
    [answers]
  );

  if (loading) {
    return <LoadingSpinner text="Preparing your quiz..." />;
  }

  if (error && !quiz) {
    return <div className="glass-card p-8 text-center text-red-600 dark:text-red-300">{error}</div>;
  }

  if (!quiz || !currentQuestion) {
    return <div className="glass-card p-8 text-center">Quiz data is unavailable.</div>;
  }

  return (
    <div className="space-y-6">
      <section className="glass-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="soft-label">
              {quiz.category} • {quiz.difficulty}
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white">{quiz.title}</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">{quiz.description}</p>
          </div>
          <div className="flex items-center gap-3 rounded-3xl bg-slate-900 px-5 py-4 text-white dark:bg-white dark:text-slate-900">
            <Clock3 size={20} />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] opacity-70">Time left</p>
              <p className="text-2xl font-black">{formatTime(secondsLeft)}</p>
            </div>
          </div>
        </div>

        {isOneMinuteWarning && (
          <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
            Less than 1 minute left. Your quiz will auto-submit when the timer reaches 00:00.
          </div>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="glass-card p-5">
          <p className="soft-label">Progress</p>
          <p className="mt-3 text-3xl font-black text-slate-900 dark:text-white">
            {answeredCount}/{quiz.questions.length}
          </p>
          <div className="mt-5 grid grid-cols-5 gap-2 lg:grid-cols-4">
            {quiz.questions.map((question, index) => (
              <button
                key={question._id}
                type="button"
                onClick={() => setCurrentQuestionIndex(index)}
                disabled={isDisabled}
                className={`rounded-2xl px-3 py-3 text-sm font-bold transition ${
                  currentQuestionIndex === index
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : answers[question._id]
                      ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </aside>

        <section className="glass-card p-6 sm:p-8">
          <p className="soft-label">Question {currentQuestionIndex + 1}</p>
          <h3 className="mt-4 text-2xl font-bold leading-9 text-slate-900 dark:text-white">{currentQuestion.question}</h3>

          <div className="mt-6 grid gap-4">
            {currentQuestion.options.map((option) => {
              const selected = answers[currentQuestion._id] === option;
              return (
                <label
                  key={option}
                  className={`cursor-pointer rounded-3xl border p-4 transition ${
                    selected
                      ? 'border-teal-500 bg-teal-50 shadow-lg shadow-teal-100 dark:bg-teal-950/40'
                      : 'border-slate-200 bg-white/80 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60'
                  }`}
                >
                  <input
                    type="radio"
                    name={currentQuestion._id}
                    value={option}
                    checked={selected}
                    disabled={isDisabled}
                    onChange={() =>
                      setAnswers((current) => ({
                        ...current,
                        [currentQuestion._id]: option,
                      }))
                    }
                    className="sr-only"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-100">{option}</span>
                </label>
              );
            })}
          </div>

          {error && <p className="mt-4 text-sm font-medium text-red-600 dark:text-red-300">{error}</p>}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCurrentQuestionIndex((index) => Math.max(index - 1, 0))}
                disabled={isDisabled || currentQuestionIndex === 0}
                className="btn-secondary"
              >
                <ArrowLeft size={16} />
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentQuestionIndex((index) => Math.min(index + 1, quiz.questions.length - 1))
                }
                disabled={isDisabled || currentQuestionIndex === quiz.questions.length - 1}
                className="btn-secondary"
              >
                Next
                <ArrowRight size={16} />
              </button>
            </div>

            <button type="button" onClick={submitQuiz} disabled={isDisabled} className="btn-primary">
              <Send size={16} />
              {submitting ? 'Submitting...' : hasSubmitted ? 'Submitted' : 'Submit Quiz'}
            </button>
          </div>
        </section>
      </section>
    </div>
  );
}

export default QuizPage;

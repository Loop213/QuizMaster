import { ShieldCheck, UserCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

const initialForm = {
  name: '',
  email: '',
  password: '',
};

function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, loading } = useAuth();
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState('');

  const targetPath = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError('');
      const action = mode === 'login' ? login : register;
      const payload =
        mode === 'login'
          ? { email: formData.email, password: formData.password }
          : formData;
      const data = await action(payload);
      navigate(data.role === 'admin' ? '/admin' : targetPath, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_1.1fr]">
      <section className="glass-card flex flex-col justify-between gap-8 p-8">
        <div>
          <p className="soft-label">Secure Authentication</p>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Sign in to start quizzes, review results, and manage the platform.
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Users can take quizzes and track history. Admins can create quizzes, manage questions, and monitor performance insights.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-teal-100 p-5 dark:bg-teal-900/30">
            <UserCircle2 className="mb-3 text-teal-700 dark:text-teal-300" />
            <p className="font-bold text-slate-900 dark:text-white">Learner Mode</p>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">Take one quiz attempt, review every answer, and monitor progress.</p>
          </div>
          <div className="rounded-3xl bg-orange-100 p-5 dark:bg-orange-900/30">
            <ShieldCheck className="mb-3 text-orange-700 dark:text-orange-300" />
            <p className="font-bold text-slate-900 dark:text-white">Admin Mode</p>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">Admins should be provisioned separately through seeded data or manual setup.</p>
          </div>
        </div>
      </section>

      <section className="glass-card p-8">
        <div className="mb-6 flex rounded-full bg-slate-100 p-1 dark:bg-slate-800">
          {['login', 'register'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setMode(type)}
              className={`flex-1 rounded-full px-4 py-3 text-sm font-bold capitalize transition ${
                mode === type
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <input
                className="input-field"
                placeholder="Full name"
                value={formData.name}
                onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </>
          )}

          <input
            className="input-field"
            type="email"
            placeholder="Email address"
            value={formData.email}
            onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
            required
          />
          <input
            className="input-field"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
            required
          />

          {error && <div className="rounded-2xl bg-red-100 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-900/30 dark:text-red-200">{error}</div>}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
      </section>
    </div>
  );
}

export default AuthPage;

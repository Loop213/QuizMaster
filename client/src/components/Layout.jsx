import { BarChart3, BrainCircuit, GraduationCap, LogOut, Mail, MoonStar, ShieldCheck, SunMedium, UserCircle2 } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

const navClassName = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
  }`;

function Layout() {
  const { isAuthenticated, isAdmin, logout, toggleTheme, user } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-white/50 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <NavLink to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-orange-400 text-white shadow-lg shadow-teal-500/20">
              <BrainCircuit size={22} />
            </div>
            <div>
              <p className="soft-label">Online Test Platform</p>
              <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">QuizMaster</h1>
            </div>
          </NavLink>

          <div className="flex flex-wrap items-center gap-2">
            <NavLink to="/" className={navClassName}>
              Home
            </NavLink>
            <NavLink to="/contact" className={navClassName}>
              <span className="inline-flex items-center gap-2">
                <Mail size={16} />
                Contact
              </span>
            </NavLink>
            <NavLink to="/gate-pyqs" className={navClassName}>
              <span className="inline-flex items-center gap-2">
                <GraduationCap size={16} />
                GATE PYQs
              </span>
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/dashboard" className={navClassName}>
                Dashboard
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/profile" className={navClassName}>
                Profile
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navClassName}>
                Admin
              </NavLink>
            )}
            {!isAuthenticated && (
              <NavLink to="/auth" className={navClassName}>
                Login
              </NavLink>
            )}
            <button type="button" onClick={toggleTheme} className="btn-secondary px-4 py-2">
              <SunMedium size={18} className="dark:hidden" />
              <MoonStar size={18} className="hidden dark:block" />
            </button>
            {isAuthenticated && (
              <>
                <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm sm:flex dark:border-slate-700 dark:bg-slate-900/70">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : null}
                  {isAdmin ? <ShieldCheck size={16} className="text-orange-500" /> : <UserCircle2 size={16} className="text-teal-500" />}
                  <span>{user?.name}</span>
                </div>
                <button type="button" onClick={logout} className="btn-secondary px-4 py-2">
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="mx-auto flex max-w-7xl items-center justify-between px-4 py-8 text-sm text-slate-500 dark:text-slate-400">
        <p>Practice smarter with timed quizzes, result insights, and admin controls.</p>
        <div className="hidden items-center gap-2 sm:flex">
          <BarChart3 size={16} />
          <span>Leaderboard ready</span>
        </div>
      </footer>
    </div>
  );
}

export default Layout;

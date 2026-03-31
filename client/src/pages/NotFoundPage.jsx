import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="glass-card mx-auto max-w-2xl p-10 text-center">
      <p className="soft-label">404</p>
      <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Page not found</h2>
      <p className="mt-4 text-slate-600 dark:text-slate-300">The page you requested does not exist or may have been moved.</p>
      <Link to="/" className="btn-primary mt-8">
        Return Home
      </Link>
    </div>
  );
}

export default NotFoundPage;

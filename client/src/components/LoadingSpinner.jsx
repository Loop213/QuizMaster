function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="glass-card mx-auto flex max-w-md flex-col items-center gap-4 p-10 text-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-teal-200 border-t-teal-600 dark:border-slate-700 dark:border-t-teal-400" />
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{text}</p>
    </div>
  );
}

export default LoadingSpinner;

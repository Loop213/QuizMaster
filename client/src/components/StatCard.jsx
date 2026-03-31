function StatCard({ label, value, tone = 'teal' }) {
  const tones = {
    teal: 'from-teal-500/15 to-teal-400/5 text-teal-700 dark:text-teal-200',
    orange: 'from-orange-500/15 to-orange-400/5 text-orange-700 dark:text-orange-200',
    sky: 'from-sky-500/15 to-sky-400/5 text-sky-700 dark:text-sky-200',
  };

  return (
    <div className={`glass-card bg-gradient-to-br ${tones[tone]} p-5`}>
      <p className="soft-label">{label}</p>
      <p className="mt-4 text-3xl font-black tracking-tight">{value}</p>
    </div>
  );
}

export default StatCard;

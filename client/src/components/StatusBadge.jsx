const STATUS_STYLES = {
  Submitted: 'bg-slate-100 text-slate-700 border-slate-300',
  'Under Review': 'bg-sky-50 text-sky-800 border-sky-200',
  'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
  Resolved: 'bg-teal-50 text-teal-800 border-teal-200',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
};

export default function StatusBadge({ status }) {
  const classes = STATUS_STYLES[status] || STATUS_STYLES.Submitted;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  );
}

const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-teal-50 text-teal-800',
  high: 'bg-amber-100 text-amber-900',
  critical: 'bg-rose-100 text-rose-900',
};

export default function PriorityBadge({ priority }) {
  const key = String(priority || 'medium').toLowerCase();
  const label = key.charAt(0).toUpperCase() + key.slice(1);
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${
        PRIORITY_STYLES[key] || PRIORITY_STYLES.medium
      }`}
    >
      {label}
    </span>
  );
}

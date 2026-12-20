import { useToast } from '../context/ToastContext.jsx';

const STYLE_MAP = {
  success: 'border-teal-500 bg-teal-50 text-teal-900',
  error: 'border-rose-500 bg-rose-50 text-rose-900',
  info: 'border-navy-600 bg-white text-navy-900',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={`flex items-start justify-between gap-3 rounded-lg border-l-4 px-4 py-3 text-sm shadow-lg ${
            STYLE_MAP[item.type] || STYLE_MAP.info
          }`}
        >
          <p className="font-medium leading-snug">{item.message}</p>
          <button
            type="button"
            onClick={() => removeToast(item.id)}
            className="text-xs font-semibold opacity-70 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { formatCategory, formatDate } from '../utils/constants.js';

export default function ComplaintCard({ complaint, onUpvote, upvoting, isUpvoted }) {
  return (
    <article className="card flex h-full flex-col justify-between p-5 transition hover:border-teal-300 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">
            {formatCategory(complaint.category)}
          </span>
          <StatusBadge status={complaint.status} />
        </div>

        <Link to={`/board/${complaint._id}`} className="group mt-3 block">
          <h3 className="text-base font-semibold leading-snug text-navy-900 group-hover:text-teal-700">
            {complaint.title}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {complaint.description}
          </p>
        </Link>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <div className="text-xs text-slate-500">
          <p>{formatDate(complaint.createdAt)}</p>
          {complaint.department && (
            <p className="mt-0.5 font-medium text-slate-600">{complaint.department}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onUpvote(complaint._id)}
          disabled={upvoting}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            isUpvoted
              ? 'border-teal-600 bg-teal-600 text-white hover:bg-teal-700'
              : 'border-slate-200 bg-slate-50 text-navy-800 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800'
          }`}
          aria-label={`Upvote complaint (${complaint.upvoteCount} upvotes)`}
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
          <span>{complaint.upvoteCount}</span>
        </button>
      </div>
    </article>
  );
}

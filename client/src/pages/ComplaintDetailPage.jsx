import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchPublicComplaintById, toggleComplaintUpvote } from '../api/complaints.js';
import { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusStepper from '../components/StatusStepper.jsx';
import Loader from '../components/Loader.jsx';
import { formatCategory, formatDateTime } from '../utils/constants.js';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [upvoting, setUpvoting] = useState(false);
  const [isUpvoted, setIsUpvoted] = useState(false);

  const { isStudentVerified, studentToken } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchPublicComplaintById(id)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Complaint not found.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleUpvote() {
    if (!isStudentVerified) {
      toast.info('Please verify your enrollment number to upvote.');
      navigate('/verify', { state: { from: `/board/${id}` } });
      return;
    }

    setUpvoting(true);
    try {
      const res = await toggleComplaintUpvote(id, studentToken);
      setData((prev) => ({
        ...prev,
        complaint: { ...prev.complaint, upvoteCount: res.upvoteCount },
      }));
      setIsUpvoted(res.upvoted);
      toast.success(res.upvoted ? 'Upvote added.' : 'Upvote removed.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update upvote.'));
    } finally {
      setUpvoting(false);
    }
  }

  if (loading) return <Loader label="Loading complaint details..." />;

  if (error || !data) {
    return (
      <div className="mx-auto max-w-2xl card p-8 text-center">
        <h1 className="text-xl font-bold text-navy-900">Unable to load complaint</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'This complaint may be private or removed.'}</p>
        <Link to="/board" className="btn-secondary mt-5">
          Back to Public Board
        </Link>
      </div>
    );
  }

  const { complaint, responses } = data;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/board" className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline">
        ← Back to Public Board
      </Link>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">
                {formatCategory(complaint.category)}
              </span>
              <StatusBadge status={complaint.status} />
            </div>
            <h1 className="text-2xl font-bold text-navy-900">{complaint.title}</h1>
          </div>

          <button
            type="button"
            onClick={handleUpvote}
            disabled={upvoting}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition ${
              isUpvoted
                ? 'border-teal-600 bg-teal-600 text-white hover:bg-teal-700'
                : 'border-slate-300 bg-slate-50 text-navy-900 hover:border-teal-500 hover:bg-teal-50'
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
            <span>{complaint.upvoteCount}</span>
          </button>
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {complaint.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
          <span>Submitted: {formatDateTime(complaint.createdAt)}</span>
          {complaint.department && (
            <span>
              Department: <strong className="text-slate-700">{complaint.department}</strong>
            </span>
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <h2 className="mb-4 text-sm font-semibold text-navy-900">Progress</h2>
          <StatusStepper status={complaint.status} rejectionReason={complaint.rejectionReason} />
        </div>
      </div>

      {/* Status timeline */}
      <div className="card p-6 sm:p-8">
        <h2 className="text-base font-bold text-navy-900">Status History</h2>
        <ol className="mt-4 space-y-4 border-l-2 border-teal-200 pl-5">
          {complaint.statusHistory.map((entry, idx) => (
            <li key={`${entry.status}-${idx}`} className="relative">
              <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-teal-600 shadow" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-navy-900">{entry.status}</p>
                <p className="text-xs text-slate-500">{formatDateTime(entry.at)}</p>
              </div>
              {entry.note && <p className="mt-1 text-sm text-slate-600">{entry.note}</p>}
            </li>
          ))}
        </ol>
      </div>

      {/* Public replies */}
      <div className="card p-6 sm:p-8">
        <h2 className="text-base font-bold text-navy-900">Official Replies</h2>
        {responses.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No official replies posted yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {responses.map((reply) => (
              <div key={reply._id} className="rounded-lg border border-teal-100 bg-teal-50/50 p-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{reply.message}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Administration Reply • {formatDateTime(reply.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

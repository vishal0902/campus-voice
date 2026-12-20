import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { trackComplaintById } from '../api/complaints.js';
import { getErrorMessage } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusStepper from '../components/StatusStepper.jsx';
import Loader from '../components/Loader.jsx';
import { formatCategory, formatDateTime, getSavedTrackingIds } from '../utils/constants.js';

export default function TrackComplaintPage() {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [trackingIdInput, setTrackingIdInput] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [savedIds] = useState(() => getSavedTrackingIds());

  async function lookup(idToTrack) {
    const clean = String(idToTrack || '').trim().toUpperCase();
    if (!clean) {
      setError('Please enter your Tracking ID (for example GRV-AB12CD34).');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await trackComplaintById(clean);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(getErrorMessage(err, 'Complaint not found.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialId) {
      lookup(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  function handleSubmit(e) {
    e.preventDefault();
    lookup(trackingIdInput);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy-900">Track Your Complaint</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter the secret Tracking ID you received after submission to check its live status, timeline, and public
          administrator replies.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="trackingId" className="sr-only">
            Tracking ID
          </label>
          <input
            id="trackingId"
            type="text"
            placeholder="GRV-XXXXXXXX"
            value={trackingIdInput}
            onChange={(e) => setTrackingIdInput(e.target.value.toUpperCase())}
            className="input-field font-mono uppercase tracking-wider"
            required
          />
          <button type="submit" disabled={loading} className="btn-primary shrink-0 px-6">
            {loading ? 'Searching...' : 'Track Status'}
          </button>
        </form>

        {/* Convenience chips from localStorage only */}
        {savedIds.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-500">
              Recent IDs <span className="font-normal">(stored only on this device)</span>:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {savedIds.map((item) => (
                <button
                  key={item.trackingId}
                  type="button"
                  onClick={() => {
                    setTrackingIdInput(item.trackingId);
                    lookup(item.trackingId);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-navy-800 transition hover:border-teal-400 hover:bg-teal-50"
                >
                  {item.trackingId}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
      </div>

      {loading && <Loader label="Looking up complaint status..." />}

      {!loading && result && (
        <div className="space-y-6">
          {/* Complaint summary + Stepper */}
          <div className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">
                  {formatCategory(result.complaint.category)}
                </span>
                {!result.complaint.isPublic && (
                  <span className="rounded-md bg-navy-800 px-2.5 py-0.5 text-xs font-semibold text-teal-200">
                    Private Report
                  </span>
                )}
                <span className="font-mono text-xs text-slate-500">{result.complaint.trackingId}</span>
              </div>
              <StatusBadge status={result.complaint.status} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-navy-900">{result.complaint.title}</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {result.complaint.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>Submitted: {formatDateTime(result.complaint.createdAt)}</span>
              {result.complaint.department && (
                <span>Department: <strong className="text-slate-700">{result.complaint.department}</strong></span>
              )}
              {result.complaint.isPublic && <span>Upvotes: {result.complaint.upvoteCount}</span>}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-6">
              <h3 className="mb-4 text-sm font-semibold text-navy-900">Progress</h3>
              <StatusStepper
                status={result.complaint.status}
                rejectionReason={result.complaint.rejectionReason}
              />
            </div>
          </div>

          {/* Status timeline */}
          <div className="card p-6 sm:p-8">
            <h3 className="text-base font-bold text-navy-900">Status Timeline</h3>
            <ol className="mt-4 space-y-4 border-l-2 border-teal-200 pl-5">
              {result.complaint.statusHistory.map((entry, idx) => (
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
            <h3 className="text-base font-bold text-navy-900">Official Replies</h3>
            {result.responses.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No official reply has been posted yet. Check back soon.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {result.responses.map((reply) => (
                  <div
                    key={reply._id}
                    className="rounded-lg border border-teal-100 bg-teal-50/50 p-4"
                  >
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                      {reply.message}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Administration Reply • {formatDateTime(reply.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

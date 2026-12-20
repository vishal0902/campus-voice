import { useState } from 'react';
import { Link } from 'react-router-dom';
import { submitComplaint } from '../api/complaints.js';
import { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CATEGORIES, saveTrackingIdLocally } from '../utils/constants.js';

export default function SubmitComplaintPage() {
  const [category, setCategory] = useState('hostel');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const { studentToken } = useAuth();
  const { toast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (title.trim().length < 5) {
      setError('Title must be at least 5 characters.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please describe the issue in at least 15 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await submitComplaint(
        { category, title: title.trim(), description: description.trim() },
        studentToken
      );

      // Save strictly in this browser's localStorage as a convenience (never linked on server)
      saveTrackingIdLocally(data.trackingId, category);

      setSubmittedResult({
        trackingId: data.trackingId,
        isPublic: data.isPublic,
        category,
      });
      toast.success('Complaint submitted anonymously!');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!submittedResult?.trackingId) return;
    try {
      await navigator.clipboard.writeText(submittedResult.trackingId);
      setCopied(true);
      toast.success('Tracking ID copied to clipboard.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Copy failed. Please select and copy the ID manually.');
    }
  }

  function handleSubmitAnother() {
    setSubmittedResult(null);
    setTitle('');
    setDescription('');
    setCategory('hostel');
    setCopied(false);
  }

  if (submittedResult) {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <div className="card border-teal-300 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-700">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-navy-900">Complaint Submitted Anonymously</h1>
          <p className="mt-2 text-sm text-slate-600">
            {submittedResult.isPublic
              ? 'Your complaint is now visible on the Public Board without any personal details.'
              : 'Because this is a Harassment report, it has been kept private from the Public Board.'}
          </p>

          {/* Big copyable tracking ID card */}
          <div className="mt-6 rounded-xl border-2 border-dashed border-teal-500 bg-teal-50/70 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Your Secret Tracking ID
            </p>
            <p
              className="mt-2 select-all font-mono text-3xl font-bold tracking-widest text-navy-900 sm:text-4xl"
              aria-label={`Tracking ID ${submittedResult.trackingId}`}
            >
              {submittedResult.trackingId}
            </p>
            <button type="button" onClick={handleCopy} className="btn-navy mt-4">
              {copied ? 'Copied!' : 'Copy Tracking ID'}
            </button>
          </div>

          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <p className="font-semibold">Save this Tracking ID right now!</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              There is no &ldquo;My Complaints&rdquo; list on the server because nothing links this complaint back to
              you. If you lose this ID, you cannot look up private updates. A copy has also been saved in your
              browser&rsquo;s <code className="font-mono">localStorage</code> (stored only on this device).
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/track?id=${submittedResult.trackingId}`} className="btn-primary">
              Track This Complaint
            </Link>
            <button type="button" onClick={handleSubmitAnother} className="btn-secondary">
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="card p-6 sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            Anonymous Submission
          </span>
          <h1 className="mt-3 text-2xl font-bold text-navy-900">Submit a Grievance or Feedback</h1>
          <p className="mt-2 text-sm text-slate-600">
            Describe the issue clearly so administrators can take action. Do not include your own name or roll number
            if you wish to remain completely anonymous.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-semibold text-navy-900">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
              required
            >
              {CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            {category === 'harassment' && (
              <p className="mt-2 rounded-lg border border-navy-200 bg-navy-50 px-3 py-2 text-xs text-navy-800">
                Privacy protection: Harassment reports are automatically kept <strong>private</strong> and will never
                appear on the Public Board. You can still track progress with your Tracking ID.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-semibold text-navy-900">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              maxLength={120}
              placeholder="Short summary, e.g. Water leakage in Block B washroom"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              required
            />
            <p className="mt-1 text-right text-xs text-slate-400">{title.length}/120</p>
          </div>

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-navy-900">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={6}
              maxLength={2000}
              placeholder="Explain where the issue happens, how long it has been occurring, and any helpful factual details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field resize-y"
              required
            />
            <p className="mt-1 text-right text-xs text-slate-400">{description.length}/2000</p>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-slate-500">
              Priority and department are assigned by administrators during review.
            </p>
            <button type="submit" disabled={submitting} className="btn-primary px-6 py-2.5">
              {submitting ? 'Submitting...' : 'Submit Anonymously'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

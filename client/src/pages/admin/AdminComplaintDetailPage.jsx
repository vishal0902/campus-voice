import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  fetchAdminComplaintById,
  updateAdminComplaint,
  postAdminResponse,
} from '../../api/admin.js';
import { getErrorMessage } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import PriorityBadge from '../../components/PriorityBadge.jsx';
import StatusStepper from '../../components/StatusStepper.jsx';
import Loader from '../../components/Loader.jsx';
import { PRIORITIES, DEPARTMENTS, formatCategory, formatDateTime } from '../../utils/constants.js';

export default function AdminComplaintDetailPage() {
  const { id } = useParams();
  const { adminToken } = useAuth();
  const { toast } = useToast();

  const [complaint, setComplaint] = useState(null);
  const [responses, setResponses] = useState([]);
  const [nextAllowed, setNextAllowed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Control form state
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('medium');
  const [department, setDepartment] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [saving, setSaving] = useState(false);

  // Reply / internal note form state
  const [message, setMessage] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [postingReply, setPostingReply] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminComplaintById(id, adminToken);
      setComplaint(data.complaint);
      setResponses(data.responses);
      setNextAllowed(data.nextAllowedStatuses || []);
      setStatus(data.complaint.status);
      setPriority(data.complaint.priority);
      setDepartment(data.complaint.department || '');
      setRejectionReason(data.complaint.rejectionReason || '');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load complaint details.'));
    } finally {
      setLoading(false);
    }
  }, [id, adminToken]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleSaveChanges(e) {
    e.preventDefault();
    if (status === 'Rejected' && status !== complaint.status && !rejectionReason.trim()) {
      toast.error('Please enter a rejection reason before rejecting this complaint.');
      return;
    }

    setSaving(true);
    try {
      const payload = { priority, department };
      if (status !== complaint.status) {
        payload.status = status;
        if (status === 'Rejected') {
          payload.rejectionReason = rejectionReason.trim();
        } else if (statusNote.trim()) {
          payload.note = statusNote.trim();
        }
      }

      const data = await updateAdminComplaint(id, payload, adminToken);
      setComplaint(data.complaint);
      setNextAllowed(data.nextAllowedStatuses || []);
      setStatus(data.complaint.status);
      setStatusNote('');
      toast.success('Complaint updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update complaint.'));
    } finally {
      setSaving(false);
    }
  }

  async function handlePostResponse(e) {
    e.preventDefault();
    if (message.trim().length < 3) {
      toast.error('Please enter a message (at least 3 characters).');
      return;
    }

    setPostingReply(true);
    try {
      const data = await postAdminResponse(
        id,
        { message: message.trim(), isPublic },
        adminToken
      );
      setResponses((prev) => [...prev, data.response]);
      setMessage('');
      toast.success(isPublic ? 'Public reply posted.' : 'Internal note saved.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to post response.'));
    } finally {
      setPostingReply(false);
    }
  }

  if (loading) return <Loader label="Loading complaint details..." />;

  if (error || !complaint) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm font-semibold text-rose-800">{error || 'Complaint not found.'}</p>
        <Link to="/admin/complaints" className="btn-secondary mt-4">
          Back to Complaints
        </Link>
      </div>
    );
  }

  const statusOptions = [complaint.status, ...nextAllowed];

  return (
    <div className="space-y-6">
      <Link
        to="/admin/complaints"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
      >
        ← Back to Complaints Table
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main content column */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">
                  {formatCategory(complaint.category)}
                </span>
                {!complaint.isPublic && (
                  <span className="rounded-md bg-navy-800 px-2.5 py-0.5 text-xs font-semibold text-teal-200">
                    Confidential / Private
                  </span>
                )}
                <PriorityBadge priority={complaint.priority} />
              </div>
              <StatusBadge status={complaint.status} />
            </div>

            <h1 className="mt-4 text-xl font-bold text-navy-900 sm:text-2xl">{complaint.title}</h1>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {complaint.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
              <span>Submitted: {formatDateTime(complaint.createdAt)}</span>
              {complaint.isPublic && <span>Upvotes: {complaint.upvoteCount}</span>}
              <span>Department: {complaint.department || 'Unassigned'}</span>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <StatusStepper status={complaint.status} rejectionReason={complaint.rejectionReason} />
            </div>
          </div>

          {/* Responses & Internal Notes */}
          <div className="card p-6">
            <h2 className="text-base font-bold text-navy-900">Replies &amp; Internal Notes</h2>

            {responses.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No replies or internal notes yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {responses.map((resp) => (
                  <div
                    key={resp._id}
                    className={`rounded-lg border p-4 ${
                      resp.isPublic
                        ? 'border-teal-200 bg-teal-50/50'
                        : 'border-amber-200 bg-amber-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-navy-900">
                        {resp.adminName}{' '}
                        {resp.adminDepartment && (
                          <span className="font-normal text-slate-500">({resp.adminDepartment})</span>
                        )}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          resp.isPublic
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-amber-200 text-amber-900'
                        }`}
                      >
                        {resp.isPublic ? 'Public Reply' : 'Internal Note'}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                      {resp.message}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-500">{formatDateTime(resp.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add reply / internal note form */}
            <form onSubmit={handlePostResponse} className="mt-6 space-y-3 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-900">
                  <input
                    type="radio"
                    name="visibility"
                    checked={isPublic}
                    onChange={() => setIsPublic(true)}
                    className="accent-teal-600"
                  />
                  Public reply (student sees this)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-amber-900">
                  <input
                    type="radio"
                    name="visibility"
                    checked={!isPublic}
                    onChange={() => setIsPublic(false)}
                    className="accent-amber-600"
                  />
                  Internal note (admins only)
                </label>
              </div>

              <textarea
                rows={4}
                maxLength={1500}
                placeholder={
                  isPublic
                    ? 'Write a clear update visible on the Track page and Public Board...'
                    : 'Write a private note for staff coordination only...'
                }
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="input-field resize-y"
                required
              />

              <button type="submit" disabled={postingReply} className={isPublic ? 'btn-primary' : 'btn-navy'}>
                {postingReply
                  ? 'Posting...'
                  : isPublic
                    ? 'Post Public Reply'
                    : 'Save Internal Note'}
              </button>
            </form>
          </div>
        </div>

        {/* Side panel: Controls + Timeline */}
        <div className="space-y-6">
          <form onSubmit={handleSaveChanges} className="card space-y-4 p-6">
            <h2 className="text-base font-bold text-navy-900">Update Complaint</h2>

            <div>
              <label htmlFor="admin-status" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </label>
              <select
                id="admin-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={nextAllowed.length === 0}
                className="input-field"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {nextAllowed.length === 0 && (
                <p className="mt-1 text-xs text-slate-500">This complaint is closed and cannot move further.</p>
              )}
            </div>

            {status === 'Rejected' && status !== complaint.status && (
              <div>
                <label htmlFor="rejection-reason" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-rose-700">
                  Rejection Reason (required)
                </label>
                <textarea
                  id="rejection-reason"
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain clearly why this complaint is being rejected..."
                  className="input-field border-rose-300"
                  required
                />
              </div>
            )}

            {status !== complaint.status && status !== 'Rejected' && (
              <div>
                <label htmlFor="status-note" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Timeline Note (optional)
                </label>
                <input
                  id="status-note"
                  type="text"
                  maxLength={300}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Brief public note for this stage"
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label htmlFor="admin-priority" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Priority
              </label>
              <select
                id="admin-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="input-field"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-department" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Department Label
              </label>
              <select
                id="admin-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input-field"
              >
                <option value="">Unassigned</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div className="card p-6">
            <h2 className="text-base font-bold text-navy-900">Status Timeline</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-teal-200 pl-4">
              {complaint.statusHistory.map((entry, idx) => (
                <li key={`${entry.status}-${idx}`} className="relative">
                  <span className="absolute -left-[23px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-teal-600" />
                  <p className="text-xs font-semibold text-navy-900">{entry.status}</p>
                  <p className="text-[11px] text-slate-500">{formatDateTime(entry.at)}</p>
                  {entry.note && <p className="mt-1 text-xs text-slate-600">{entry.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

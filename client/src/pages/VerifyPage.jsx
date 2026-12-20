import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { verifyEnrollment } from '../api/auth.js';
import { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function VerifyPage() {
  const [enrollmentNumber, setEnrollmentNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { isStudentVerified, saveStudentSession } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/submit';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmed = enrollmentNumber.trim();
    if (!trimmed) {
      setError('Please enter your enrollment number.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await verifyEnrollment(trimmed);
      saveStudentSession(data.token);
      toast.success('Verification successful. You can now submit or upvote anonymously.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not verify your enrollment number.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="card p-6 sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            Step 1: Anonymous Verification
          </span>
          <h1 className="mt-3 text-2xl font-bold text-navy-900">Verify college membership</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Enter your enrollment number to confirm you are a student. It is hashed immediately to issue a temporary
            2-hour anonymous session token.
          </p>
        </div>

        {/* Clear privacy assurance */}
        <div className="mb-6 rounded-lg border border-teal-200 bg-teal-50/70 p-4 text-sm text-teal-900">
          <p className="font-semibold">Your identity is NOT stored with complaints.</p>
          <p className="mt-1 text-xs leading-relaxed text-teal-800">
            The server compares only a one-way HMAC-SHA256 hash against the eligible student list. Your plain
            enrollment number is never saved in any database table, never logged, and never attached to your
            submitted complaint.
          </p>
        </div>

        {isStudentVerified ? (
          <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-center">
            <p className="text-sm font-semibold text-navy-800">You are already verified for this session.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/submit" className="btn-primary">
                Submit a Complaint
              </Link>
              <Link to="/board" className="btn-secondary">
                Go to Public Board
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="enrollmentNumber" className="mb-1.5 block text-sm font-semibold text-navy-900">
                Enrollment Number
              </label>
              <input
                id="enrollmentNumber"
                name="enrollmentNumber"
                type="text"
                autoComplete="off"
                placeholder="e.g. 2500530140001"
                value={enrollmentNumber}
                onChange={(e) => setEnrollmentNumber(e.target.value)}
                className="input-field font-mono"
                required
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Demo note: For this mini project demo, enrollment number alone is accepted (e.g.{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-navy-800">2500530140001</code>{' '}
                to{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-navy-800">2500530140030</code>).
                Production systems would verify using a college email OTP.
              </p>
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Verifying...' : 'Verify & Continue Anonymously'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

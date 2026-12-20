import { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { loginAdmin } from '../../api/auth.js';
import { getErrorMessage } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { isAdminAuthenticated, saveAdminSession } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  if (isAdminAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const redirectTo = location.state?.from || '/admin/dashboard';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginAdmin(email.trim(), password);
      saveAdminSession(data.token, data.admin);
      toast.success(`Welcome back, ${data.admin.name}.`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card p-6 sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
            Staff Portal
          </span>
          <h1 className="mt-3 text-2xl font-bold text-navy-900">Admin Sign In</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to review grievances, update status workflows, and post official replies.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-semibold text-navy-900">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              placeholder="hostel.admin@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-semibold text-navy-900">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              required
            />
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-navy w-full py-3">
            {submitting ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
          <p className="font-semibold text-navy-800">Demo Admin Accounts:</p>
          <p className="mt-1 font-mono">hostel.admin@campus.edu / Admin@123</p>
          <p className="font-mono">academic.admin@campus.edu / Admin@123</p>
        </div>
      </div>
    </div>
  );
}

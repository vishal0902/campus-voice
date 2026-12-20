import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-teal-600 text-white'
      : 'text-slate-100 hover:bg-navy-700 hover:text-white'
  }`;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isStudentVerified, clearStudentSession, isAdminAuthenticated, clearAdminSession } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  function handleStudentLogout() {
    clearStudentSession();
    toast.info('Student verification session cleared.');
    setMenuOpen(false);
    navigate('/');
  }

  function handleAdminLogout() {
    clearAdminSession();
    toast.info('Signed out from admin portal.');
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-navy-700 bg-navy-800 text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500 text-navy-900 shadow-inner">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 12.5l1.7 1.7 3.3-3.7" />
            </svg>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight sm:text-base">CampusVoice</p>
            <p className="text-[11px] text-teal-200">Anonymous Grievance &amp; Feedback System</p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/board" className={navLinkClass}>
            Public Board
          </NavLink>
          <NavLink to="/submit" className={navLinkClass}>
            Submit
          </NavLink>
          <NavLink to="/track" className={navLinkClass}>
            Track
          </NavLink>

          <span className="mx-2 h-5 w-px bg-navy-600" aria-hidden="true" />

          {isAdminAuthenticated ? (
            <>
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                Admin Panel
              </NavLink>
              <button
                type="button"
                onClick={handleAdminLogout}
                className="rounded-lg border border-navy-200/30 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-navy-700"
              >
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/admin/login" className={navLinkClass}>
              Admin
            </NavLink>
          )}

          {isStudentVerified && !isAdminAuthenticated && (
            <button
              type="button"
              onClick={handleStudentLogout}
              className="ml-1 rounded-lg border border-teal-400/50 bg-teal-500/15 px-2.5 py-1.5 text-xs font-medium text-teal-100 hover:bg-teal-500/25"
              title="Clear anonymous student session"
            >
              Verified ✓
            </button>
          )}
        </nav>

        {/* Mobile hamburger button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-100 hover:bg-navy-700 md:hidden"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav className="border-t border-navy-700 bg-navy-900 px-4 py-3 md:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/board" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Public Board
            </NavLink>
            <NavLink to="/submit" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Submit Complaint
            </NavLink>
            <NavLink to="/track" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Track Complaint
            </NavLink>
            {isAdminAuthenticated ? (
              <>
                <NavLink to="/admin/dashboard" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  Admin Dashboard
                </NavLink>
                <NavLink to="/admin/complaints" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  Manage Complaints
                </NavLink>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="mt-1 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-200 hover:bg-navy-700"
                >
                  Admin Logout
                </button>
              </>
            ) : (
              <NavLink to="/admin/login" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                Admin Login
              </NavLink>
            )}
            {isStudentVerified && !isAdminAuthenticated && (
              <button
                type="button"
                onClick={handleStudentLogout}
                className="mt-1 rounded-lg px-3 py-2 text-left text-sm font-medium text-teal-200 hover:bg-navy-700"
              >
                Clear Student Verification
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

import { createContext, useContext, useState, useEffect } from 'react';
import { fetchAdminMe } from '../api/auth.js';

const STUDENT_TOKEN_KEY = 'student_jwt';
const ADMIN_TOKEN_KEY = 'admin_jwt';

const AuthContext = createContext(null);

/**
 * Simple helper to read the expiry timestamp (`exp`) from a JWT payload
 * on the client purely for UI session state. Real verification always happens on the server.
 */
function isTokenExpired(token) {
  if (!token) return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }) {
  const [studentToken, setStudentToken] = useState(() => {
    const stored = localStorage.getItem(STUDENT_TOKEN_KEY);
    if (stored && !isTokenExpired(stored)) return stored;
    localStorage.removeItem(STUDENT_TOKEN_KEY);
    return null;
  });

  const [adminToken, setAdminToken] = useState(() => {
    const stored = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (stored && !isTokenExpired(stored)) return stored;
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    return null;
  });

  const [admin, setAdmin] = useState(null);
  const [adminLoading, setAdminLoading] = useState(Boolean(adminToken));

  // Verify stored admin token on page reload so protected admin routes stay reliable
  useEffect(() => {
    if (!adminToken) {
      setAdmin(null);
      setAdminLoading(false);
      return;
    }

    let cancelled = false;
    setAdminLoading(true);
    fetchAdminMe(adminToken)
      .then((data) => {
        if (!cancelled) setAdmin(data.admin);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(ADMIN_TOKEN_KEY);
          setAdminToken(null);
          setAdmin(null);
        }
      })
      .finally(() => {
        if (!cancelled) setAdminLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  function saveStudentSession(token) {
    localStorage.setItem(STUDENT_TOKEN_KEY, token);
    setStudentToken(token);
  }

  function clearStudentSession() {
    localStorage.removeItem(STUDENT_TOKEN_KEY);
    setStudentToken(null);
  }

  function saveAdminSession(token, adminData) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    setAdminToken(token);
    setAdmin(adminData);
  }

  function clearAdminSession() {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminToken(null);
    setAdmin(null);
  }

  const isStudentVerified = Boolean(studentToken) && !isTokenExpired(studentToken);
  const isAdminAuthenticated = Boolean(adminToken && admin) && !isTokenExpired(adminToken);

  return (
    <AuthContext.Provider
      value={{
        studentToken,
        isStudentVerified,
        saveStudentSession,
        clearStudentSession,
        adminToken,
        admin,
        adminLoading,
        isAdminAuthenticated,
        saveAdminSession,
        clearAdminSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

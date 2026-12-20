import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

/**
 * Extract Bearer token from Authorization header.
 */
function getBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim();
}

/**
 * Verify a student JWT containing { role: 'student', anonId }.
 * Attaches req.student = { anonId }. Never reads or logs enrollment numbers.
 */
export function requireStudent(req, res, next) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Student verification required. Please verify your enrollment number.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'student' || !payload.anonId) {
      return res.status(403).json({ message: 'Invalid student token.' });
    }
    req.student = { anonId: payload.anonId };
    return next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError'
      ? 'Your verification session has expired. Please verify again.'
      : 'Invalid verification token.';
    return res.status(401).json({ message: msg });
  }
}

/**
 * Verify an admin JWT containing { role: 'admin', adminId }.
 * Loads the admin record without passwordHash and attaches req.admin.
 */
export async function requireAdmin(req, res, next) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Admin authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'admin' || !payload.adminId) {
      return res.status(403).json({ message: 'Admin access required.' });
    }

    const admin = await Admin.findById(payload.adminId).select('-passwordHash');
    if (!admin) {
      return res.status(401).json({ message: 'Admin account not found.' });
    }

    req.admin = admin;
    return next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError'
      ? 'Admin session expired. Please sign in again.'
      : 'Invalid admin token.';
    return res.status(401).json({ message: msg });
  }
}

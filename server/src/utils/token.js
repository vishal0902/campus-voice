import crypto from 'crypto';
import jwt from 'jsonwebtoken';

/**
 * Normalize enrollment numbers so extra spaces or lowercase letters
 * always produce the same hash.
 */
export function normalizeEnrollmentNumber(value) {
  return String(value || '').trim().toUpperCase();
}

/**
 * Compute HMAC-SHA256 hash using TOKEN_SECRET.
 * Used for:
 *  - enrollmentHash = hmacHash(enrollmentNumber)
 *  - anonId         = hmacHash(enrollmentNumber + ':anon')
 * Adding ':anon' ensures the anonId inside the JWT cannot be matched directly
 * against EligibleStudent.enrollmentHash.
 */
export function hmacHash(value) {
  const secret = process.env.TOKEN_SECRET;
  if (!secret) {
    throw new Error('TOKEN_SECRET is not configured');
  }
  return crypto.createHmac('sha256', secret).update(String(value)).digest('hex');
}

export function hashEnrollmentNumber(enrollmentNumber) {
  return hmacHash(normalizeEnrollmentNumber(enrollmentNumber));
}

export function createAnonId(enrollmentNumber) {
  return hmacHash(`${normalizeEnrollmentNumber(enrollmentNumber)}:anon`);
}

/**
 * Sign a short-lived student JWT containing ONLY { role: 'student', anonId }.
 * Plain enrollment numbers are never placed in the token.
 */
export function signStudentToken(anonId) {
  return jwt.sign({ role: 'student', anonId }, process.env.JWT_SECRET, {
    expiresIn: '2h',
  });
}

/**
 * Sign an admin JWT containing { role: 'admin', adminId }.
 */
export function signAdminToken(adminId) {
  return jwt.sign({ role: 'admin', adminId: String(adminId) }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
}

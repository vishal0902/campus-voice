import crypto from 'crypto';

// Excluded ambiguous characters (0, O, 1, I) so tracking IDs are easy to read and type
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generate a random tracking ID in the format GRV-XXXXXXXX
 * using cryptographically secure random bytes.
 */
export function generateTrackingId() {
  const bytes = crypto.randomBytes(8);
  let suffix = '';
  for (let i = 0; i < 8; i += 1) {
    suffix += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `GRV-${suffix}`;
}

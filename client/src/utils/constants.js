export const CATEGORIES = [
  { value: 'hostel', label: 'Hostel' },
  { value: 'mess', label: 'Mess' },
  { value: 'lab', label: 'Labs' },
  { value: 'academics', label: 'Academics' },
  { value: 'harassment', label: 'Harassment (Private)' },
  { value: 'other', label: 'Other' },
];

export const PUBLIC_CATEGORIES = CATEGORIES.filter((c) => c.value !== 'harassment');

export const STATUSES = ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];

export const PRIORITIES = ['low', 'medium', 'high', 'critical'];

export const DEPARTMENTS = [
  'Hostel Administration',
  'Mess Committee',
  'Lab & IT',
  'Academics',
  'Internal Complaints Committee',
  'Administration',
];

export function formatCategory(value) {
  const found = CATEGORIES.find((c) => c.value === value);
  if (!found) return value || 'Other';
  return found.value === 'harassment' ? 'Harassment' : found.label;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const LOCAL_TRACKING_KEY = 'saved_tracking_ids';

/**
 * Convenience helper storing submitted tracking IDs ONLY in this browser's localStorage.
 * The server never links tracking IDs to a student account.
 */
export function getSavedTrackingIds() {
  try {
    const raw = localStorage.getItem(LOCAL_TRACKING_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTrackingIdLocally(trackingId, category) {
  try {
    const existing = getSavedTrackingIds().filter((item) => item.trackingId !== trackingId);
    const next = [{ trackingId, category, savedAt: new Date().toISOString() }, ...existing].slice(0, 10);
    localStorage.setItem(LOCAL_TRACKING_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

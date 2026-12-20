/**
 * Allowed status transitions (enforced strictly on the server).
 * Flow: Submitted -> Under Review -> In Progress -> Resolved
 * Rejected is allowed from Submitted, Under Review, or In Progress (and requires a reason).
 * No backward moves and no skipping stages.
 */
export const ALLOWED_TRANSITIONS = {
  Submitted: ['Under Review', 'Rejected'],
  'Under Review': ['In Progress', 'Rejected'],
  'In Progress': ['Resolved', 'Rejected'],
  Resolved: [],
  Rejected: [],
};

/**
 * Check whether moving from currentStatus to nextStatus is permitted.
 */
export function canTransition(currentStatus, nextStatus) {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
}

/**
 * Get the list of valid next statuses for a given current status.
 */
export function getNextStatuses(currentStatus) {
  return ALLOWED_TRANSITIONS[currentStatus] || [];
}

import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  getAdminComplaints,
  getAdminComplaintById,
  updateComplaint,
  addResponse,
  getAdminStats,
} from '../controllers/admin.controller.js';
import { CATEGORIES, PRIORITIES, STATUSES, DEPARTMENTS } from '../models/Complaint.js';
import { requireAdmin } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// Every admin endpoint requires a valid admin JWT
router.use(requireAdmin);

// KPI summary and chart counts
router.get('/stats', getAdminStats);

// Filtered and paginated complaints list
router.get(
  '/complaints',
  [
    query('status').optional().isIn(['all', ...STATUSES]).withMessage('Invalid status filter.'),
    query('category').optional().isIn(['all', ...CATEGORIES]).withMessage('Invalid category filter.'),
    query('priority').optional().isIn(['all', ...PRIORITIES]).withMessage('Invalid priority filter.'),
    query('department')
      .optional()
      .isIn(['all', 'unassigned', ...DEPARTMENTS])
      .withMessage('Invalid department filter.'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100.'),
  ],
  handleValidation,
  getAdminComplaints
);

// Single complaint detail (includes internal notes)
router.get('/complaints/:id', getAdminComplaintById);

// Update complaint status, priority, or department
router.patch(
  '/complaints/:id',
  [
    body('status').optional().isIn(STATUSES).withMessage('Invalid status value.'),
    body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority value.'),
    body('department')
      .optional()
      .isIn(['', ...DEPARTMENTS])
      .withMessage('Invalid department value.'),
    body('rejectionReason')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Rejection reason must be under 500 characters.'),
    body('note')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Note must be under 300 characters.'),
  ],
  handleValidation,
  updateComplaint
);

// Add a public reply or internal note
router.post(
  '/complaints/:id/responses',
  [
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Response message is required.')
      .isLength({ min: 3, max: 1500 })
      .withMessage('Message must be between 3 and 1500 characters.'),
    body('isPublic').isBoolean().withMessage('isPublic must be true or false.'),
  ],
  handleValidation,
  addResponse
);

export default router;

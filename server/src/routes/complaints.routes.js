import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  createComplaint,
  getPublicComplaints,
  getPublicComplaintById,
  toggleUpvote,
} from '../controllers/complaints.controller.js';
import { CATEGORIES, STATUSES } from '../models/Complaint.js';
import { requireStudent } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// Public board listing (no auth required)
router.get(
  '/public',
  [
    query('category')
      .optional()
      .isIn(['all', ...CATEGORIES])
      .withMessage('Invalid category filter.'),
    query('status')
      .optional()
      .isIn(['all', ...STATUSES])
      .withMessage('Invalid status filter.'),
    query('sort')
      .optional()
      .isIn(['recent', 'top'])
      .withMessage('Sort must be either recent or top.'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.'),
  ],
  handleValidation,
  getPublicComplaints
);

// Public complaint detail with public replies (no auth required)
router.get('/public/:id', getPublicComplaintById);

// Submit a new anonymous complaint (student JWT required)
router.post(
  '/',
  requireStudent,
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required.')
      .isLength({ min: 5, max: 120 })
      .withMessage('Title must be between 5 and 120 characters.'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required.')
      .isLength({ min: 15, max: 2000 })
      .withMessage('Description must be between 15 and 2000 characters.'),
    body('category')
      .trim()
      .isIn(CATEGORIES)
      .withMessage('Please select a valid category.'),
  ],
  handleValidation,
  createComplaint
);

// Toggle upvote on a public complaint (student JWT required)
router.post('/:id/upvote', requireStudent, toggleUpvote);

export default router;

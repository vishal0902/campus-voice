import { Router } from 'express';
import { body } from 'express-validator';
import { verifyStudent, adminLogin, getAdminMe } from '../controllers/auth.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// Student verification -> returns anonymous student JWT (2h expiry)
router.post(
  '/verify',
  [
    body('enrollmentNumber')
      .trim()
      .notEmpty()
      .withMessage('Enrollment number is required.')
      .isLength({ min: 5, max: 30 })
      .withMessage('Enter a valid enrollment number.'),
  ],
  handleValidation,
  verifyStudent
);

// Admin sign-in -> returns admin JWT (8h expiry)
router.post(
  '/admin/login',
  [
    body('email').trim().isEmail().withMessage('Enter a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidation,
  adminLogin
);

// Current admin profile check
router.get('/admin/me', requireAdmin, getAdminMe);

export default router;

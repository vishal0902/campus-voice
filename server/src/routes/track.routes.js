import { Router } from 'express';
import { param } from 'express-validator';
import { trackComplaint } from '../controllers/track.controller.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// Track complaint status by secret tracking ID (no auth required)
router.get(
  '/:trackingId',
  [
    param('trackingId')
      .trim()
      .matches(/^GRV-[A-Za-z0-9]{8}$/)
      .withMessage('Tracking ID must look like GRV-XXXXXXXX.'),
  ],
  handleValidation,
  trackComplaint
);

export default router;

import mongoose from 'mongoose';

export const CATEGORIES = ['hostel', 'mess', 'lab', 'academics', 'harassment', 'other'];
export const PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const STATUSES = ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];

// Fixed list of departments that admins can pick from when assigning a complaint
export const DEPARTMENTS = [
  'Hostel Administration',
  'Mess Committee',
  'Lab & IT',
  'Academics',
  'Internal Complaints Committee',
  'Administration',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: STATUSES,
      required: true,
    },
    at: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
  },
  // No subdocument _id needed; never store admin identity in public status history
  { _id: false }
);

/**
 * Complaint document.
 * ANONYMITY GUARANTEE: This schema intentionally has NO anonId, NO IP address,
 * NO user agent, and NO name/email/enrollment number.
 */
const complaintSchema = new mongoose.Schema(
  {
    // Secret random ID (GRV-XXXXXXXX) shown once on submission for status tracking.
    // Never exposed on the public board endpoints.
    trackingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: true,
    },
    // Priority is controlled only by admins; students always start at 'medium'
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'medium',
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Submitted',
    },
    // Optional label picked by an admin from a fixed dropdown; empty by default
    department: {
      type: String,
      default: '',
      trim: true,
    },
    upvoteCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Harassment complaints are automatically kept private from the public board
    isPublic: {
      type: Boolean,
      default: true,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Helpful indexes for common filters and sorting on the public board and admin table
complaintSchema.index({ isPublic: 1, category: 1, status: 1, createdAt: -1 });
complaintSchema.index({ isPublic: 1, upvoteCount: -1 });

export default mongoose.model('Complaint', complaintSchema);

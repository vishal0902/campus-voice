import mongoose from 'mongoose';

/**
 * Response stores admin replies on a complaint.
 * isPublic = true  -> visible to the student on Track page and Public Board
 * isPublic = false -> internal note visible ONLY to admins
 */
const responseSchema = new mongoose.Schema({
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true,
    index: true,
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1500,
  },
  isPublic: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Response', responseSchema);

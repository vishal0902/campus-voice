import mongoose from 'mongoose';

/**
 * Vote tracks which anonymous student token (anonId) upvoted which complaint.
 * Because the Complaint collection stores NO anonId, a vote can NEVER be linked
 * back to who originally submitted the complaint.
 */
const voteSchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
    },
    anonId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// Unique compound index stops the same student from upvoting twice
voteSchema.index({ complaintId: 1, anonId: 1 }, { unique: true });

export default mongoose.model('Vote', voteSchema);

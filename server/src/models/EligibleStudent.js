import mongoose from 'mongoose';

/**
 * EligibleStudent proves college membership without keeping plain enrollment numbers.
 * Only HMAC-SHA256(enrollmentNumber, TOKEN_SECRET) is stored.
 */
const eligibleStudentSchema = new mongoose.Schema({
  enrollmentHash: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('EligibleStudent', eligibleStudentSchema);

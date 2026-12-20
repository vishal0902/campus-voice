import mongoose from 'mongoose';

/**
 * Admin accounts. All admins have equal permissions (no superadmin role).
 * Passwords are stored exclusively as bcrypt hashes.
 */
const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Admin', adminSchema);

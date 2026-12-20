import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import EligibleStudent from '../models/EligibleStudent.js';
import { hashEnrollmentNumber, createAnonId, signStudentToken, signAdminToken } from '../utils/token.js';

/**
 * POST /api/auth/verify
 * Verify college membership using enrollmentNumber.
 * ANONYMITY: Only hashes the input with HMAC-SHA256. Never stores or logs
 * the plain enrollment number, and never puts it in the returned JWT.
 * Note: For this MCA demo, the enrollment number alone is accepted.
 */
export async function verifyStudent(req, res, next) {
  try {
    const { enrollmentNumber } = req.body;
    const enrollmentHash = hashEnrollmentNumber(enrollmentNumber);

    const eligible = await EligibleStudent.findOne({ enrollmentHash }).select('_id').lean();
    if (!eligible) {
      return res.status(401).json({
        message: 'Enrollment number not found in the eligible student list.',
      });
    }

    const anonId = createAnonId(enrollmentNumber);
    const token = signStudentToken(anonId);

    return res.json({
      token,
      role: 'student',
      expiresIn: '2h',
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/admin/login
 * Authenticate an admin using email and password checked with bcrypt.
 */
export async function adminLogin(req, res, next) {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: String(email).trim().toLowerCase() });

    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signAdminToken(admin._id);

    return res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        department: admin.department,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/admin/me
 * Return the currently signed-in admin (without passwordHash).
 */
export function getAdminMe(req, res) {
  return res.json({
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      department: req.admin.department,
    },
  });
}

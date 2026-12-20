import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import Vote from '../models/Vote.js';
import Response from '../models/Response.js';
import { generateTrackingId } from '../utils/trackingId.js';

/**
 * Escape special regex characters so plain text searches cannot break MongoDB $regex.
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * POST /api/complaints (Student JWT required)
 * Create an anonymous complaint.
 * ANONYMITY: Never stores anonId, IP, user agent, or any personal identifier.
 * Students cannot set priority, status, department, or isPublic.
 */
export async function createComplaint(req, res, next) {
  try {
    const { title, description, category } = req.body;
    const isPublic = category !== 'harassment';

    // Retry briefly in the extremely rare case of a random trackingId collision
    let trackingId = '';
    let complaint = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      trackingId = generateTrackingId();
      try {
        complaint = await Complaint.create({
          trackingId,
          title,
          description,
          category,
          priority: 'medium',
          status: 'Submitted',
          department: '',
          upvoteCount: 0,
          isPublic,
          rejectionReason: '',
          statusHistory: [
            {
              status: 'Submitted',
              at: new Date(),
              note: isPublic
                ? 'Complaint submitted anonymously.'
                : 'Confidential complaint submitted anonymously and kept off the public board.',
            },
          ],
        });
        break;
      } catch (err) {
        if (err.code === 11000 && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    return res.status(201).json({
      trackingId: complaint.trackingId,
      id: complaint._id,
      isPublic: complaint.isPublic,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/complaints/public (No auth required)
 * List public complaints with filtering, search, sorting, and pagination.
 * Strictly excludes harassment (isPublic: false) and never exposes trackingId.
 */
export async function getPublicComplaints(req, res, next) {
  try {
    const { category, status, search, sort = 'recent' } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);

    const filter = { isPublic: true };

    if (category && category !== 'all') {
      filter.category = category;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const sortOption = sort === 'top' ? { upvoteCount: -1, createdAt: -1 } : { createdAt: -1 };
    const skip = (page - 1) * limit;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .select('-trackingId -__v')
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Complaint.countDocuments(filter),
    ]);

    return res.json({
      complaints,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/complaints/public/:id (No auth required)
 * Fetch a single public complaint with its status history and public replies only.
 * Never exposes trackingId, internal notes, or admin identity.
 */
export async function getPublicComplaintById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid complaint ID.' });
    }

    const complaint = await Complaint.findOne({ _id: id, isPublic: true })
      .select('-trackingId -__v')
      .lean();

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const responses = await Response.find({ complaintId: complaint._id, isPublic: true })
      .select('message createdAt')
      .sort({ createdAt: 1 })
      .lean();

    return res.json({
      complaint,
      responses,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/complaints/:id/upvote (Student JWT required)
 * Toggle the authenticated student's upvote on a public complaint.
 * Uses Vote { complaintId, anonId } unique compound index to prevent double upvotes.
 */
export async function toggleUpvote(req, res, next) {
  try {
    const { id } = req.params;
    const { anonId } = req.student;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid complaint ID.' });
    }

    const complaint = await Complaint.findOne({ _id: id, isPublic: true }).select('_id upvoteCount');
    if (!complaint) {
      return res.status(404).json({ message: 'Public complaint not found.' });
    }

    const existingVote = await Vote.findOne({ complaintId: complaint._id, anonId });

    let upvoted = false;
    let updatedComplaint;

    if (existingVote) {
      await Vote.deleteOne({ _id: existingVote._id });
      updatedComplaint = await Complaint.findByIdAndUpdate(
        complaint._id,
        { $inc: { upvoteCount: -1 } },
        { new: true }
      ).select('upvoteCount');
      // Guard against any negative count
      if (updatedComplaint.upvoteCount < 0) {
        updatedComplaint.upvoteCount = 0;
        await updatedComplaint.save();
      }
      upvoted = false;
    } else {
      await Vote.create({ complaintId: complaint._id, anonId });
      updatedComplaint = await Complaint.findByIdAndUpdate(
        complaint._id,
        { $inc: { upvoteCount: 1 } },
        { new: true }
      ).select('upvoteCount');
      upvoted = true;
    }

    return res.json({
      upvoteCount: updatedComplaint.upvoteCount,
      upvoted,
    });
  } catch (err) {
    // Handle race condition where two upvote requests hit the unique index together
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You have already upvoted this complaint.' });
    }
    return next(err);
  }
}

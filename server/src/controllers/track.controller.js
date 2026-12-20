import Complaint from '../models/Complaint.js';
import Response from '../models/Response.js';

/**
 * GET /api/track/:trackingId (No auth required)
 * Look up a complaint using its secret trackingId (GRV-XXXXXXXX).
 * Returns ONLY public-safe fields, status history, and public replies.
 * Internal notes and admin identities are NEVER returned.
 */
export async function trackComplaint(req, res, next) {
  try {
    const trackingId = String(req.params.trackingId || '').trim().toUpperCase();

    const complaint = await Complaint.findOne({ trackingId })
      .select('title description category status department isPublic rejectionReason statusHistory upvoteCount createdAt updatedAt')
      .lean();

    if (!complaint) {
      return res.status(404).json({
        message: 'No complaint found with that Tracking ID. Please double-check and try again.',
      });
    }

    // Only return public replies (isPublic: true); never internal notes
    const publicResponses = await Response.find({
      complaintId: complaint._id,
      isPublic: true,
    })
      .select('message createdAt')
      .sort({ createdAt: 1 })
      .lean();

    return res.json({
      complaint: {
        id: complaint._id,
        trackingId,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        status: complaint.status,
        department: complaint.department,
        isPublic: complaint.isPublic,
        rejectionReason: complaint.rejectionReason,
        statusHistory: complaint.statusHistory,
        upvoteCount: complaint.upvoteCount,
        createdAt: complaint.createdAt,
        updatedAt: complaint.updatedAt,
      },
      responses: publicResponses,
    });
  } catch (err) {
    return next(err);
  }
}

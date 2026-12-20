import mongoose from 'mongoose';
import Complaint, { CATEGORIES, STATUSES, DEPARTMENTS } from '../models/Complaint.js';
import Response from '../models/Response.js';
import { canTransition, getNextStatuses } from '../utils/statusFlow.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/admin/complaints (Admin JWT required)
 * Filterable, searchable, paginated complaint table for admins.
 * Includes private (harassment) complaints.
 */
export async function getAdminComplaints(req, res, next) {
  try {
    const { status, category, priority, department, search } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (priority && priority !== 'all') {
      filter.priority = priority;
    }
    if (department && department !== 'all') {
      filter.department = department === 'unassigned' ? '' : department;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const skip = (page - 1) * limit;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .select('-trackingId -__v')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Complaint.countDocuments(filter),
    ]);

    return res.json({
      complaints,
      departments: DEPARTMENTS,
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
 * GET /api/admin/complaints/:id (Admin JWT required)
 * Returns complaint details, next allowed statuses, and ALL responses
 * (both public replies and internal notes).
 */
export async function getAdminComplaintById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid complaint ID.' });
    }

    const complaint = await Complaint.findById(id).select('-trackingId -__v').lean();
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const responses = await Response.find({ complaintId: complaint._id })
      .populate('adminId', 'name department')
      .sort({ createdAt: 1 })
      .lean();

    const formattedResponses = responses.map((resp) => ({
      _id: resp._id,
      message: resp.message,
      isPublic: resp.isPublic,
      createdAt: resp.createdAt,
      adminName: resp.adminId?.name || 'Admin',
      adminDepartment: resp.adminId?.department || '',
    }));

    return res.json({
      complaint,
      responses: formattedResponses,
      nextAllowedStatuses: getNextStatuses(complaint.status),
      departments: DEPARTMENTS,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/complaints/:id (Admin JWT required)
 * Update status (strictly following server status flow), priority, or department.
 * Rejecting a complaint requires a non-empty rejectionReason.
 */
export async function updateComplaint(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid complaint ID.' });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const { status, priority, department, rejectionReason, note } = req.body;
    let changed = false;

    if (priority !== undefined && priority !== complaint.priority) {
      complaint.priority = priority;
      changed = true;
    }

    if (department !== undefined && department !== complaint.department) {
      complaint.department = department;
      changed = true;
    }

    if (status !== undefined && status !== complaint.status) {
      if (!canTransition(complaint.status, status)) {
        const allowed = getNextStatuses(complaint.status);
        const hint = allowed.length
          ? `Allowed next status(es): ${allowed.join(', ')}.`
          : 'This complaint is already closed and cannot be moved further.';
        return res.status(400).json({
          message: `Cannot move complaint from "${complaint.status}" to "${status}". ${hint}`,
        });
      }

      const trimmedReason = String(rejectionReason || '').trim();
      if (status === 'Rejected' && !trimmedReason) {
        return res.status(400).json({
          message: 'A rejection reason is required when rejecting a complaint.',
        });
      }

      complaint.status = status;
      if (status === 'Rejected') {
        complaint.rejectionReason = trimmedReason;
      }

      const historyNote =
        status === 'Rejected'
          ? trimmedReason
          : String(note || '').trim() || `Status updated to ${status}.`;

      // Never store admin identity in statusHistory so public views stay neutral
      complaint.statusHistory.push({
        status,
        at: new Date(),
        note: historyNote,
      });
      changed = true;
    }

    if (changed) {
      await complaint.save();
    }

    const safeComplaint = complaint.toObject();
    delete safeComplaint.trackingId;
    delete safeComplaint.__v;

    return res.json({
      complaint: safeComplaint,
      nextAllowedStatuses: getNextStatuses(complaint.status),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/admin/complaints/:id/responses (Admin JWT required)
 * Add a public reply or an internal admin-only note to a complaint.
 */
export async function addResponse(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid complaint ID.' });
    }

    const complaint = await Complaint.findById(id).select('_id');
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    const { message, isPublic } = req.body;
    const response = await Response.create({
      complaintId: complaint._id,
      adminId: req.admin._id,
      message,
      isPublic: Boolean(isPublic),
    });

    return res.status(201).json({
      response: {
        _id: response._id,
        message: response.message,
        isPublic: response.isPublic,
        createdAt: response.createdAt,
        adminName: req.admin.name,
        adminDepartment: req.admin.department,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/stats (Admin JWT required)
 * Returns KPI counts (total, open, resolved, rejected) and grouped counts
 * by category and by status for the two Chart.js charts.
 */
export async function getAdminStats(req, res, next) {
  try {
    const [categoryCounts, statusCounts] = await Promise.all([
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    // Pre-fill every category and status with 0 so charts stay consistent
    const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    for (const row of categoryCounts) {
      if (row._id in byCategory) {
        byCategory[row._id] = row.count;
      }
    }

    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const row of statusCounts) {
      if (row._id in byStatus) {
        byStatus[row._id] = row.count;
      }
    }

    const resolved = byStatus.Resolved;
    const rejected = byStatus.Rejected;
    const open = byStatus.Submitted + byStatus['Under Review'] + byStatus['In Progress'];
    const total = open + resolved + rejected;

    return res.json({
      total,
      open,
      resolved,
      rejected,
      byCategory,
      byStatus,
    });
  } catch (err) {
    return next(err);
  }
}

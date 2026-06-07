const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');

/**
 * @desc    Apply for leave
 * @route   POST /api/leaves
 * @access  Private
 */
const applyLeave = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found.',
      });
    }

    const { type, startDate, endDate, reason } = req.body;

    if (!type || !startDate || !endDate || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Type, start date, end date, and reason are required.',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date.',
      });
    }

    // Calculate total days (excluding weekends)
    let totalDays = 0;
    const current = new Date(start);
    while (current <= end) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        totalDays++;
      }
      current.setDate(current.getDate() + 1);
    }

    if (totalDays === 0) {
      return res.status(400).json({
        success: false,
        message: 'Leave period must include at least one working day.',
      });
    }

    // Check for overlapping leave requests
    const overlapping = await Leave.findOne({
      employeeId: employee._id,
      status: { $in: ['pending', 'approved'] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } },
      ],
    });

    if (overlapping) {
      return res.status(400).json({
        success: false,
        message: 'You already have a leave request for overlapping dates.',
      });
    }

    const leave = await Leave.create({
      employeeId: employee._id,
      type,
      startDate: start,
      endDate: end,
      totalDays,
      reason,
    });

    // Create notification for managers/admins
    const User = require('../models/User');
    const approvers = await User.find({
      role: { $in: ['admin', 'senior_manager', 'hr_recruiter'] },
      isActive: true,
    });

    const notifications = approvers.map((approver) => ({
      userId: approver._id,
      title: 'New Leave Request',
      message: `${employee.firstName} ${employee.lastName} has applied for ${type} leave from ${start.toLocaleDateString()} to ${end.toLocaleDateString()} (${totalDays} days).`,
      type: 'info',
      link: `/leaves/${leave._id}`,
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      success: true,
      message: `Leave request submitted for ${totalDays} day(s).`,
      data: leave,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's leaves
 * @route   GET /api/leaves/my
 * @access  Private
 */
const getMyLeaves = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(200).json({
        success: true,
        data: [],
        leaveBalance: {
          sick: { total: 12, used: 0, remaining: 12 },
          casual: { total: 12, used: 0, remaining: 12 },
          earned: { total: 15, used: 0, remaining: 15 },
          maternity: { total: 180, used: 0, remaining: 180 },
          paternity: { total: 15, used: 0, remaining: 15 },
        }
      });
    }

    const { status, type, year } = req.query;
    const query = { employeeId: employee._id };

    if (status) query.status = status;
    if (type) query.type = type;
    if (year) {
      query.startDate = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`),
      };
    }

    const leaves = await Leave.find(query)
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    // Calculate leave balances (typical Indian company policy)
    const currentYear = year || new Date().getFullYear();
    const yearLeaves = await Leave.find({
      employeeId: employee._id,
      status: 'approved',
      startDate: {
        $gte: new Date(`${currentYear}-01-01`),
        $lte: new Date(`${currentYear}-12-31`),
      },
    });

    const leaveBalance = {
      sick: { total: 12, used: 0, remaining: 12 },
      casual: { total: 12, used: 0, remaining: 12 },
      earned: { total: 15, used: 0, remaining: 15 },
      maternity: { total: 180, used: 0, remaining: 180 },
      paternity: { total: 15, used: 0, remaining: 15 },
    };

    yearLeaves.forEach((l) => {
      if (leaveBalance[l.type]) {
        leaveBalance[l.type].used += l.totalDays;
        leaveBalance[l.type].remaining = leaveBalance[l.type].total - leaveBalance[l.type].used;
      }
    });

    res.status(200).json({
      success: true,
      data: leaves,
      leaveBalance,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all pending leave requests
 * @route   GET /api/leaves/pending
 * @access  Private (Admin, Senior Manager, HR)
 */
const getPendingLeaves = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [leaves, total] = await Promise.all([
      Leave.find({ status: 'pending' })
        .populate({
          path: 'employeeId',
          select: 'firstName lastName employeeId department designation',
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Leave.countDocuments({ status: 'pending' }),
    ]);

    res.status(200).json({
      success: true,
      data: leaves,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve or reject leave request
 * @route   PUT /api/leaves/:id/approve
 * @access  Private (Admin, Senior Manager, HR)
 */
const approveRejectLeave = async (req, res, next) => {
  try {
    const { status, approvalNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be "approved" or "rejected".',
      });
    }

    const leave = await Leave.findById(req.params.id).populate('employeeId');

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found.',
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Leave request is already ${leave.status}.`,
      });
    }

    leave.status = status;
    leave.approvedBy = req.user._id;
    leave.approvalNote = approvalNote || '';

    await leave.save();

    // Notify the employee
    if (leave.employeeId && leave.employeeId.userId) {
      await Notification.create({
        userId: leave.employeeId.userId,
        title: `Leave ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: `Your ${leave.type} leave request from ${leave.startDate.toLocaleDateString()} to ${leave.endDate.toLocaleDateString()} has been ${status}.${approvalNote ? ` Note: ${approvalNote}` : ''}`,
        type: status === 'approved' ? 'success' : 'warning',
        link: `/leaves/${leave._id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: `Leave request ${status}.`,
      data: leave,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get leave statistics
 * @route   GET /api/leaves/stats
 * @access  Private (Admin, Senior Manager, HR)
 */
const getLeaveStats = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const yearStart = new Date(`${year}-01-01`);
    const yearEnd = new Date(`${year}-12-31`);

    const [byType, byMonth, byDepartment, statusBreakdown] = await Promise.all([
      // Leave by type
      Leave.aggregate([
        {
          $match: {
            startDate: { $gte: yearStart, $lte: yearEnd },
            status: 'approved',
          },
        },
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            totalDays: { $sum: '$totalDays' },
          },
        },
        { $sort: { totalDays: -1 } },
      ]),
      // Leave by month
      Leave.aggregate([
        {
          $match: {
            startDate: { $gte: yearStart, $lte: yearEnd },
            status: 'approved',
          },
        },
        {
          $group: {
            _id: { $month: '$startDate' },
            count: { $sum: 1 },
            totalDays: { $sum: '$totalDays' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      // Leave by department
      Leave.aggregate([
        {
          $match: {
            startDate: { $gte: yearStart, $lte: yearEnd },
          },
        },
        {
          $lookup: {
            from: 'employees',
            localField: 'employeeId',
            foreignField: '_id',
            as: 'employee',
          },
        },
        { $unwind: '$employee' },
        {
          $group: {
            _id: '$employee.department',
            totalRequests: { $sum: 1 },
            totalDays: { $sum: '$totalDays' },
            approved: {
              $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] },
            },
          },
        },
        { $sort: { totalDays: -1 } },
      ]),
      // Status breakdown
      Leave.aggregate([
        {
          $match: {
            startDate: { $gte: yearStart, $lte: yearEnd },
          },
        },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        year: parseInt(year),
        byType,
        byMonth,
        byDepartment,
        statusBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getPendingLeaves,
  approveRejectLeave,
  getLeaveStats,
};

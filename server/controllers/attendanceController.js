const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

/**
 * @desc    Check in for today
 * @route   POST /api/attendance/check-in
 * @access  Private
 */
const checkIn = async (req, res, next) => {
  try {
    // Find employee by userId
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found.',
      });
    }

    // Get today's date (start of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check for duplicate check-in
    const existingAttendance = await Attendance.findOne({
      employeeId: employee._id,
      date: today,
    });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        message: 'Already checked in for today.',
        data: existingAttendance,
      });
    }

    const now = new Date();
    const checkInHour = now.getHours();

    // Determine status based on check-in time (9 AM is standard)
    let status = 'present';
    if (checkInHour >= 10) {
      status = 'late';
    }

    const attendance = await Attendance.create({
      employeeId: employee._id,
      date: today,
      checkIn: now,
      status,
      notes: req.body.notes || '',
    });

    res.status(201).json({
      success: true,
      message: `Checked in successfully at ${now.toLocaleTimeString()}.${status === 'late' ? ' (Marked as late)' : ''}`,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check out for today
 * @route   PUT /api/attendance/check-out
 * @access  Private
 */
const checkOut = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found.',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employeeId: employee._id,
      date: today,
    });

    if (!attendance) {
      return res.status(400).json({
        success: false,
        message: 'No check-in record found for today. Please check in first.',
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Already checked out for today.',
      });
    }

    const now = new Date();
    attendance.checkOut = now;

    // Calculate work hours
    const diffMs = now - attendance.checkIn;
    const workHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
    attendance.workHours = workHours;

    // Calculate overtime (standard: 8 hours)
    if (workHours > 8) {
      attendance.overtime = parseFloat((workHours - 8).toFixed(2));
    }

    // Update status if worked less than 4 hours
    if (workHours < 4) {
      attendance.status = 'half_day';
    }

    if (req.body.notes) {
      attendance.notes = req.body.notes;
    }

    await attendance.save();

    res.status(200).json({
      success: true,
      message: `Checked out at ${now.toLocaleTimeString()}. Work hours: ${workHours}h`,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's attendance records
 * @route   GET /api/attendance/my
 * @access  Private
 */
const getMyAttendance = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(200).json({
        success: true,
        data: [],
        pagination: { current: 1, pages: 0, total: 0 },
      });
    }

    const { startDate, endDate, page = 1, limit = 30 } = req.query;

    const query = { employeeId: employee._id };

    // Date range filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [records, total] = await Promise.all([
      Attendance.find(query).sort({ date: -1 }).skip(skip).limit(parseInt(limit)),
      Attendance.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: records,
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
 * @desc    Get specific employee's attendance
 * @route   GET /api/attendance/employee/:employeeId
 * @access  Private (Admin, Senior Manager)
 */
const getEmployeeAttendance = async (req, res, next) => {
  try {
    const { startDate, endDate, page = 1, limit = 30 } = req.query;

    const query = { employeeId: req.params.employeeId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [records, total] = await Promise.all([
      Attendance.find(query)
        .populate({
          path: 'employeeId',
          select: 'firstName lastName employeeId department',
        })
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Attendance.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: records,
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
 * @desc    Get company-wide attendance report
 * @route   GET /api/attendance/report
 * @access  Private (Admin, Senior Manager, HR)
 */
const getAttendanceReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const matchStage = {};
    if (Object.keys(dateFilter).length > 0) {
      matchStage.date = dateFilter;
    }

    const [statusBreakdown, departmentStats, dailyStats, overallStats] = await Promise.all([
      // Status breakdown
      Attendance.aggregate([
        ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      // Department-wise attendance
      Attendance.aggregate([
        ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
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
            totalRecords: { $sum: 1 },
            presentCount: {
              $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] },
            },
            avgWorkHours: { $avg: '$workHours' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      // Daily attendance for the past 7 days
      Attendance.aggregate([
        {
          $match: {
            date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            present: {
              $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] },
            },
            absent: {
              $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] },
            },
            onLeave: {
              $sum: { $cond: [{ $eq: ['$status', 'on_leave'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      // Overall stats
      Attendance.aggregate([
        ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
        {
          $group: {
            _id: null,
            totalRecords: { $sum: 1 },
            avgWorkHours: { $avg: '$workHours' },
            totalOvertime: { $sum: '$overtime' },
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        statusBreakdown,
        departmentStats,
        dailyStats,
        overall: overallStats[0] || { totalRecords: 0, avgWorkHours: 0, totalOvertime: 0 },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update/correct an attendance record
 * @route   PUT /api/attendance/:id
 * @access  Private (Admin)
 */
const updateAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found.',
      });
    }

    const { checkIn, checkOut, status, notes } = req.body;

    if (checkIn) attendance.checkIn = new Date(checkIn);
    if (checkOut) attendance.checkOut = new Date(checkOut);
    if (status) attendance.status = status;
    if (notes !== undefined) attendance.notes = notes;

    // Recalculate work hours if both check-in and check-out exist
    if (attendance.checkIn && attendance.checkOut) {
      const diffMs = new Date(attendance.checkOut) - new Date(attendance.checkIn);
      attendance.workHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
      attendance.overtime = attendance.workHours > 8
        ? parseFloat((attendance.workHours - 8).toFixed(2))
        : 0;
    }

    await attendance.save();

    res.status(200).json({
      success: true,
      message: 'Attendance record updated.',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkIn,
  checkOut,
  getMyAttendance,
  getEmployeeAttendance,
  getAttendanceReport,
  updateAttendance,
};

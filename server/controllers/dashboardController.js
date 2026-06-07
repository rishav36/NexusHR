const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');
const Leave = require('../models/Leave');
const Performance = require('../models/Performance');
const JobPosting = require('../models/JobPosting');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

/**
 * @desc    Get admin dashboard data
 * @route   GET /api/dashboard/admin
 * @access  Private (Admin)
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const [
      totalEmployees,
      activeEmployees,
      departmentDistribution,
      todayAttendance,
      totalActiveEmployeesCount,
      pendingLeaves,
      currentPayroll,
      recentActivities,
      monthlyJoins,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
      Employee.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Attendance.countDocuments({
        date: today,
        status: { $in: ['present', 'late'] },
      }),
      Employee.countDocuments({ status: 'active' }),
      Leave.countDocuments({ status: 'pending' }),
      Payroll.aggregate([
        { $match: { month: currentMonth, year: currentYear } },
        {
          $group: {
            _id: null,
            totalGross: { $sum: '$grossSalary' },
            totalNet: { $sum: '$netSalary' },
            count: { $sum: 1 },
          },
        },
      ]),
      // Recent activities (latest notifications/events)
      Notification.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'name'),
      // Monthly hiring trends (last 6 months)
      Employee.aggregate([
        {
          $match: {
            dateOfJoining: {
              $gte: new Date(today.getFullYear(), today.getMonth() - 5, 1),
            },
          },
        },
        {
          $group: {
            _id: {
              month: { $month: '$dateOfJoining' },
              year: { $year: '$dateOfJoining' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const attendanceRate = totalActiveEmployeesCount > 0
      ? parseFloat(((todayAttendance / totalActiveEmployeesCount) * 100).toFixed(1))
      : 0;

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        departments: departmentDistribution.length,
        attendanceRate,
        todayPresent: todayAttendance,
        pendingLeaves,
        payrollSummary: currentPayroll[0] || { totalGross: 0, totalNet: 0, count: 0 },
        departmentDistribution,
        recentActivities,
        monthlyTrends: monthlyJoins,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get manager dashboard data
 * @route   GET /api/dashboard/manager
 * @access  Private (Senior Manager)
 */
const getManagerDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get employees managed by this user
    const teamMembers = await Employee.find({
      $or: [
        { managerId: req.user._id },
        { department: req.user.department },
      ],
      status: 'active',
    });

    const teamIds = teamMembers.map((e) => e._id);

    const [
      teamAttendance,
      pendingLeaves,
      teamPerformance,
      recentLeaves,
    ] = await Promise.all([
      // Today's team attendance
      Attendance.find({
        employeeId: { $in: teamIds },
        date: today,
      }).populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId',
      }),
      // Pending leaves from team
      Leave.find({
        employeeId: { $in: teamIds },
        status: 'pending',
      }).populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId',
      }),
      // Team performance scores
      Performance.find({
        employeeId: { $in: teamIds },
      })
        .sort({ overallScore: -1 })
        .limit(10)
        .populate({
          path: 'employeeId',
          select: 'firstName lastName employeeId department',
        })
        .select('employeeId overallScore ratings period'),
      // Recent leave activity
      Leave.find({
        employeeId: { $in: teamIds },
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate({
          path: 'employeeId',
          select: 'firstName lastName',
        }),
    ]);

    const presentCount = teamAttendance.filter(
      (a) => a.status === 'present' || a.status === 'late'
    ).length;

    res.status(200).json({
      success: true,
      data: {
        teamSize: teamMembers.length,
        todayPresent: presentCount,
        todayAbsent: teamMembers.length - presentCount,
        attendanceRate: teamMembers.length > 0
          ? parseFloat(((presentCount / teamMembers.length) * 100).toFixed(1))
          : 0,
        pendingApprovals: pendingLeaves.length,
        pendingLeaves,
        teamAttendance,
        performanceLeaders: teamPerformance,
        recentLeaves,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get HR recruiter dashboard data
 * @route   GET /api/dashboard/hr
 * @access  Private (HR Recruiter)
 */
const getHRDashboard = async (req, res, next) => {
  try {
    const [
      openPositions,
      totalApplications,
      screeningQueue,
      recentApplications,
      jobStats,
      pendingLeaves,
    ] = await Promise.all([
      JobPosting.countDocuments({ status: 'open' }),
      Application.countDocuments(),
      Application.countDocuments({ interviewStatus: 'pending' }),
      Application.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('jobId', 'title department')
        .select('candidateName email aiScore interviewStatus createdAt jobId'),
      // Applications per job
      JobPosting.find({ status: 'open' })
        .select('title department applicationsCount status deadline')
        .sort({ createdAt: -1 })
        .limit(10),
      Leave.countDocuments({ status: 'pending' }),
    ]);

    // AI screening stats
    const [screened, shortlisted, hired, rejected] = await Promise.all([
      Application.countDocuments({ interviewStatus: 'screened' }),
      Application.countDocuments({ interviewStatus: 'shortlisted' }),
      Application.countDocuments({ interviewStatus: 'hired' }),
      Application.countDocuments({ interviewStatus: 'rejected' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        openPositions,
        totalApplications,
        screeningQueue,
        pendingLeaves,
        applicationStats: {
          screened,
          shortlisted,
          hired,
          rejected,
        },
        recentApplications,
        activeJobs: jobStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get employee personal dashboard
 * @route   GET /api/dashboard/employee
 * @access  Private
 */
const getEmployeeDashboard = async (req, res, next) => {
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

    const currentYear = today.getFullYear();

    const [
      todayAttendance,
      monthAttendance,
      leaveBalance,
      latestPayslip,
      latestReview,
      notifications,
    ] = await Promise.all([
      // Today's attendance
      Attendance.findOne({
        employeeId: employee._id,
        date: today,
      }),
      // This month's attendance summary
      Attendance.aggregate([
        {
          $match: {
            employeeId: employee._id,
            date: {
              $gte: new Date(today.getFullYear(), today.getMonth(), 1),
              $lte: today,
            },
          },
        },
        {
          $group: {
            _id: null,
            present: {
              $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] },
            },
            absent: {
              $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] },
            },
            late: {
              $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] },
            },
            avgWorkHours: { $avg: '$workHours' },
            totalDays: { $sum: 1 },
          },
        },
      ]),
      // Leave balance calculation
      Leave.aggregate([
        {
          $match: {
            employeeId: employee._id,
            status: 'approved',
            startDate: {
              $gte: new Date(`${currentYear}-01-01`),
              $lte: new Date(`${currentYear}-12-31`),
            },
          },
        },
        {
          $group: {
            _id: '$type',
            used: { $sum: '$totalDays' },
          },
        },
      ]),
      // Latest payslip
      Payroll.findOne({ employeeId: employee._id })
        .sort({ year: -1, month: -1 })
        .select('month year netSalary grossSalary status payDate'),
      // Latest performance review
      Performance.findOne({ employeeId: employee._id })
        .sort({ createdAt: -1 })
        .select('overallScore ratings period status'),
      // Unread notifications
      Notification.find({ userId: req.user._id, isRead: false })
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    // Build leave balance
    const leaveAllowances = {
      sick: 12, casual: 12, earned: 15, maternity: 180, paternity: 15,
    };
    const leaveBalanceFormatted = {};
    Object.keys(leaveAllowances).forEach((type) => {
      const used = leaveBalance.find((l) => l._id === type);
      leaveBalanceFormatted[type] = {
        total: leaveAllowances[type],
        used: used ? used.used : 0,
        remaining: leaveAllowances[type] - (used ? used.used : 0),
      };
    });

    res.status(200).json({
      success: true,
      data: {
        employee: {
          id: employee._id,
          employeeId: employee.employeeId,
          name: `${employee.firstName} ${employee.lastName}`,
          department: employee.department,
          designation: employee.designation,
        },
        todayAttendance,
        monthAttendance: monthAttendance[0] || {
          present: 0,
          absent: 0,
          late: 0,
          avgWorkHours: 0,
          totalDays: 0,
        },
        leaveBalance: leaveBalanceFormatted,
        latestPayslip,
        latestReview,
        notifications,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getManagerDashboard,
  getHRDashboard,
  getEmployeeDashboard,
};

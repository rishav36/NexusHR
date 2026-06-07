const Application = require('../models/Application');
const Employee = require('../models/Employee');
const JobPosting = require('../models/JobPosting');
const Attendance = require('../models/Attendance');
const Performance = require('../models/Performance');
const Leave = require('../models/Leave');
const aiService = require('../services/aiService');

/**
 * @desc    Start an AI interview session for an application
 * @route   POST /api/ai/interview/:applicationId/start
 * @access  Private (Admin, HR)
 */
const startInterview = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId).populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    // Start the interview with an initial greeting
    const initialMessage = `Hello, I'm ${application.candidateName} and I'm here for the interview for the ${application.jobId.title} position.`;

    const result = await aiService.conductInterview(
      application._id.toString(),
      initialMessage,
      [],
      application.jobId
    );

    // Save chat history
    application.aiChatHistory = result.chatHistory;
    application.interviewStatus = 'interviewed';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Interview session started.',
      data: {
        applicationId: application._id,
        candidateName: application.candidateName,
        jobTitle: application.jobId.title,
        aiResponse: result.response,
        chatHistory: result.chatHistory,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send candidate message and get AI response
 * @route   POST /api/ai/interview/:applicationId/respond
 * @access  Private (Admin, HR)
 */
const respondToInterview = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required.',
      });
    }

    const application = await Application.findById(req.params.applicationId).populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const result = await aiService.conductInterview(
      application._id.toString(),
      message,
      application.aiChatHistory || [],
      application.jobId
    );

    // Update chat history
    application.aiChatHistory = result.chatHistory;
    await application.save();

    res.status(200).json({
      success: true,
      data: {
        aiResponse: result.response,
        chatHistory: result.chatHistory,
        totalExchanges: Math.floor(result.chatHistory.length / 2),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Complete interview and get AI evaluation
 * @route   POST /api/ai/interview/:applicationId/evaluate
 * @access  Private (Admin, HR)
 */
const evaluateInterviewCtrl = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId).populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (!application.aiChatHistory || application.aiChatHistory.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient interview data. Conduct at least one exchange first.',
      });
    }

    const evaluation = await aiService.evaluateInterview(
      application.aiChatHistory,
      application.jobId
    );

    res.status(200).json({
      success: true,
      message: 'Interview evaluated successfully.',
      data: {
        applicationId: application._id,
        candidateName: application.candidateName,
        jobTitle: application.jobId.title,
        evaluation,
        totalExchanges: Math.floor(application.aiChatHistory.length / 2),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get AI-generated insights for an employee
 * @route   GET /api/ai/insights/:employeeId
 * @access  Private (Admin, Senior Manager, HR)
 */
const getEmployeeInsights = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.employeeId)
      .populate('userId', 'name email role');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    // Gather employee data for analysis
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [attendanceData, performanceData, leaveData] = await Promise.all([
      // Attendance for last 30 days
      Attendance.aggregate([
        {
          $match: {
            employeeId: employee._id,
            date: { $gte: thirtyDaysAgo },
          },
        },
        {
          $group: {
            _id: null,
            totalDays: { $sum: 1 },
            presentDays: {
              $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] },
            },
            absentDays: {
              $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] },
            },
            lateDays: {
              $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] },
            },
            avgWorkHours: { $avg: '$workHours' },
          },
        },
      ]),
      // Latest performance review
      Performance.findOne({ employeeId: employee._id })
        .sort({ createdAt: -1 })
        .select('ratings overallScore'),
      // Leave data for current year
      Leave.aggregate([
        {
          $match: {
            employeeId: employee._id,
            status: 'approved',
            startDate: { $gte: new Date(`${new Date().getFullYear()}-01-01`) },
          },
        },
        {
          $group: {
            _id: null,
            totalTaken: { $sum: '$totalDays' },
            sick: {
              $sum: { $cond: [{ $eq: ['$type', 'sick'] }, '$totalDays', 0] },
            },
            casual: {
              $sum: { $cond: [{ $eq: ['$type', 'casual'] }, '$totalDays', 0] },
            },
          },
        },
      ]),
    ]);

    const employeeInsightData = {
      name: `${employee.firstName} ${employee.lastName}`,
      department: employee.department,
      designation: employee.designation,
      dateOfJoining: employee.dateOfJoining,
      skills: employee.skills,
      attendance: attendanceData[0] || {
        totalDays: 0,
        presentDays: 0,
        absentDays: 0,
        lateDays: 0,
        avgWorkHours: 0,
      },
      performance: performanceData || { overallScore: null, ratings: null },
      leaves: leaveData[0] || { totalTaken: 0, sick: 0, casual: 0 },
    };

    const insights = await aiService.getEmployeeInsights(employeeInsightData);

    res.status(200).json({
      success: true,
      data: {
        employee: {
          id: employee._id,
          name: employeeInsightData.name,
          department: employee.department,
          designation: employee.designation,
        },
        rawData: employeeInsightData,
        insights,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startInterview,
  respondToInterview,
  evaluateInterview: evaluateInterviewCtrl,
  getEmployeeInsights,
};

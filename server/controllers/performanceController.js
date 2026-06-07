const Performance = require('../models/Performance');
const Employee = require('../models/Employee');

/**
 * @desc    Create a new performance review
 * @route   POST /api/performance
 * @access  Private (Admin, Senior Manager, HR)
 */
const createReview = async (req, res, next) => {
  try {
    const {
      employeeId,
      period,
      ratings,
      goals,
      feedback,
      strengths,
      improvements,
      status,
    } = req.body;

    // Verify employee exists
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    const review = await Performance.create({
      employeeId,
      reviewerId: req.user._id,
      period,
      ratings,
      goals: goals || [],
      feedback,
      strengths,
      improvements,
      status: status || 'draft',
    });

    const populatedReview = await Performance.findById(review._id)
      .populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId department designation',
      })
      .populate('reviewerId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Performance review created successfully.',
      data: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's performance reviews
 * @route   GET /api/performance/my
 * @access  Private
 */
const getMyReviews = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const reviews = await Performance.find({ employeeId: employee._id })
      .populate('reviewerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get specific employee's reviews
 * @route   GET /api/performance/employee/:employeeId
 * @access  Private (Admin, Senior Manager, HR)
 */
const getEmployeeReviews = async (req, res, next) => {
  try {
    const reviews = await Performance.find({ employeeId: req.params.employeeId })
      .populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId department designation',
      })
      .populate('reviewerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a performance review
 * @route   PUT /api/performance/:id
 * @access  Private (Admin, Senior Manager, HR)
 */
const updateReview = async (req, res, next) => {
  try {
    const review = await Performance.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Performance review not found.',
      });
    }

    const allowedFields = [
      'ratings', 'goals', 'feedback', 'strengths', 'improvements', 'status', 'period',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        review[field] = req.body[field];
      }
    });

    await review.save(); // triggers pre-save for overallScore

    const updatedReview = await Performance.findById(review._id)
      .populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId department designation',
      })
      .populate('reviewerId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Performance review updated.',
      data: updatedReview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get performance statistics
 * @route   GET /api/performance/stats/overview
 * @access  Private (Admin, Senior Manager, HR)
 */
const getPerformanceStats = async (req, res, next) => {
  try {
    const { period } = req.query;
    const matchStage = {};
    if (period) matchStage.period = period;

    const [departmentAverages, topPerformers, ratingDistribution, overallStats] =
      await Promise.all([
        // Department average scores
        Performance.aggregate([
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
              avgScore: { $avg: '$overallScore' },
              avgProductivity: { $avg: '$ratings.productivity' },
              avgQuality: { $avg: '$ratings.quality' },
              avgTeamwork: { $avg: '$ratings.teamwork' },
              avgCommunication: { $avg: '$ratings.communication' },
              avgLeadership: { $avg: '$ratings.leadership' },
              reviewCount: { $sum: 1 },
            },
          },
          { $sort: { avgScore: -1 } },
        ]),
        // Top performers
        Performance.find(matchStage)
          .populate({
            path: 'employeeId',
            select: 'firstName lastName employeeId department designation',
          })
          .sort({ overallScore: -1 })
          .limit(10)
          .select('employeeId overallScore ratings period'),
        // Rating distribution
        Performance.aggregate([
          ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
          {
            $bucket: {
              groupBy: '$overallScore',
              boundaries: [0, 2, 3, 4, 5.1],
              default: 'unrated',
              output: { count: { $sum: 1 } },
            },
          },
        ]),
        // Overall statistics
        Performance.aggregate([
          ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
          {
            $group: {
              _id: null,
              avgOverall: { $avg: '$overallScore' },
              totalReviews: { $sum: 1 },
              maxScore: { $max: '$overallScore' },
              minScore: { $min: '$overallScore' },
            },
          },
        ]),
      ]);

    res.status(200).json({
      success: true,
      data: {
        departmentAverages,
        topPerformers,
        ratingDistribution,
        overall: overallStats[0] || {
          avgOverall: 0,
          totalReviews: 0,
          maxScore: 0,
          minScore: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all performance reviews
 * @route   GET /api/performance/reviews
 * @access  Private (Admin, Senior Manager, HR)
 */
const getAllReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [reviews, total] = await Promise.all([
      Performance.find()
        .populate({
          path: 'employeeId',
          select: 'firstName lastName employeeId department designation',
        })
        .populate('reviewerId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Performance.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: reviews,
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

module.exports = {
  createReview,
  getMyReviews,
  getEmployeeReviews,
  getAllReviews,
  updateReview,
  getPerformanceStats,
};

const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const JobPosting = require('../models/JobPosting');
const Application = require('../models/Application');
const aiService = require('../services/aiService');

/**
 * @desc    Create a new job posting
 * @route   POST /api/recruitment/jobs
 * @access  Private (Admin, HR)
 */
const createJob = async (req, res, next) => {
  try {
    const {
      title, department, description, requirements, skills,
      experience, salaryRange, location, type, deadline,
    } = req.body;

    const job = await JobPosting.create({
      title,
      department,
      description,
      requirements: requirements || [],
      skills: skills || [],
      experience,
      salaryRange,
      location,
      type: type || 'full_time',
      status: 'open',
      postedBy: req.user._id,
      deadline: deadline ? new Date(deadline) : null,
    });

    res.status(201).json({
      success: true,
      message: 'Job posting created successfully.',
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all job postings with filters
 * @route   GET /api/recruitment/jobs
 * @access  Private
 */
const getJobs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      department,
      type,
      search,
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (department) query.department = department;
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [jobs, total] = await Promise.all([
      JobPosting.find(query)
        .populate('postedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      JobPosting.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: jobs,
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
 * @desc    Update job posting
 * @route   PUT /api/recruitment/jobs/:id
 * @access  Private (Admin, HR)
 */
const updateJob = async (req, res, next) => {
  try {
    const job = await JobPosting.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    const allowedFields = [
      'title', 'department', 'description', 'requirements', 'skills',
      'experience', 'salaryRange', 'location', 'type', 'status', 'deadline',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    res.status(200).json({
      success: true,
      message: 'Job posting updated.',
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a job application (public endpoint)
 * @route   POST /api/recruitment/jobs/:jobId/apply
 * @access  Public
 */
const submitApplication = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { candidateName, email, phone, coverLetter } = req.body;

    // Verify job exists and is open
    const job = await JobPosting.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    if (job.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'This job posting is no longer accepting applications.',
      });
    }

    // Check for duplicate application
    const existingApp = await Application.findOne({ jobId, email: email.toLowerCase() });
    if (existingApp) {
      return res.status(400).json({
        success: false,
        message: 'An application with this email already exists for this job.',
      });
    }

    let resumeUrl = '';
    let resumeText = '';

    // Handle file upload
    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;

      // Extract text from PDF
      if (req.file.mimetype === 'application/pdf') {
        try {
          const pdfBuffer = fs.readFileSync(req.file.path);
          const pdfData = await pdfParse(pdfBuffer);
          resumeText = pdfData.text;
        } catch (pdfErr) {
          console.error('PDF parsing error:', pdfErr.message);
          // Continue without text extraction
        }
      }
    }

    const application = await Application.create({
      jobId,
      candidateName,
      email: email.toLowerCase(),
      phone,
      resumeUrl,
      resumeText,
      coverLetter,
    });

    // Increment application count
    job.applicationsCount += 1;
    await job.save();

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: {
        id: application._id,
        candidateName: application.candidateName,
        email: application.email,
        status: application.interviewStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get applications for a job
 * @route   GET /api/recruitment/jobs/:jobId/applications
 * @access  Private (Admin, HR)
 */
const getApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const {
      page = 1,
      limit = 20,
      status,
      sortBy = 'aiScore',
      sortOrder = 'desc',
    } = req.query;

    const query = { jobId };
    if (status) query.interviewStatus = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('jobId', 'title department')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-aiChatHistory -resumeText'),
      Application.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: applications,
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
 * @desc    Screen a single resume with AI
 * @route   POST /api/recruitment/applications/:id/screen
 * @access  Private (Admin, HR)
 */
const screenResume = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId).populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    // Extract text from PDF if not already done
    if (!application.resumeText && application.resumeUrl) {
      try {
        const filePath = path.join(__dirname, '..', application.resumeUrl);
        if (fs.existsSync(filePath)) {
          const pdfBuffer = fs.readFileSync(filePath);
          const pdfData = await pdfParse(pdfBuffer);
          application.resumeText = pdfData.text;
        }
      } catch (pdfErr) {
        console.error('PDF extraction error:', pdfErr.message);
      }
    }

    if (!application.resumeText) {
      return res.status(400).json({
        success: false,
        message: 'No resume text available for screening. Upload a valid PDF resume.',
      });
    }

    const evaluation = await aiService.screenResume(
      application.resumeText,
      application.jobId
    );

    // Update application with AI evaluation
    application.aiScore = evaluation.overallFit;
    application.aiEvaluation = evaluation;
    application.interviewStatus = 'screened';
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Resume screened successfully.',
      data: {
        applicationId: application._id,
        candidateName: application.candidateName,
        aiScore: evaluation.overallFit,
        recommendation: evaluation.recommendation,
        evaluation,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Batch screen all pending applications for a job
 * @route   POST /api/recruitment/jobs/:jobId/batch-screen
 * @access  Private (Admin, HR)
 */
const batchScreenResumes = async (req, res, next) => {
  try {
    const job = await JobPosting.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    const applications = await Application.find({
      jobId: req.params.jobId,
      interviewStatus: 'pending',
      resumeText: { $exists: true, $ne: '' },
    });

    if (applications.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No pending applications with resume text found.',
      });
    }

    const results = [];
    const errors = [];

    for (const app of applications) {
      try {
        const evaluation = await aiService.screenResume(app.resumeText, job);

        app.aiScore = evaluation.overallFit;
        app.aiEvaluation = evaluation;
        app.interviewStatus = 'screened';
        await app.save();

        results.push({
          applicationId: app._id,
          candidateName: app.candidateName,
          aiScore: evaluation.overallFit,
          recommendation: evaluation.recommendation,
        });
      } catch (err) {
        errors.push({
          applicationId: app._id,
          candidateName: app.candidateName,
          error: err.message,
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Screened ${results.length} of ${applications.length} applications.`,
      data: {
        screened: results.length,
        failed: errors.length,
        results,
        errors,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed AI evaluation for an application
 * @route   GET /api/recruitment/applications/:id/evaluation
 * @access  Private (Admin, HR)
 */
const getAIEvaluation = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId)
      .populate('jobId', 'title department skills requirements experience')
      .select('candidateName email aiScore aiEvaluation interviewStatus');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (!application.aiEvaluation) {
      return res.status(400).json({
        success: false,
        message: 'AI evaluation not yet performed. Screen the resume first.',
      });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJob,
  getJobs,
  updateJob,
  submitApplication,
  getApplications,
  screenResume,
  batchScreenResumes,
  getAIEvaluation,
};

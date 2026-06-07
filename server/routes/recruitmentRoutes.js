const express = require('express');
const router = express.Router();
const {
  createJob,
  getJobs,
  updateJob,
  submitApplication,
  getApplications,
  screenResume,
  batchScreenResumes,
  getAIEvaluation,
} = require('../controllers/recruitmentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public route for job applicants
router.post('/apply', upload.single('resume'), submitApplication);

// Protected routes
router.use(protect);

router
  .route('/jobs')
  .get(getJobs)
  .post(authorize('admin', 'hr_recruiter'), createJob);

router.put('/jobs/:id', authorize('admin', 'hr_recruiter'), updateJob);

router.get('/applications/:jobId', authorize('admin', 'hr_recruiter', 'senior_manager'), getApplications);
router.post('/screen/:applicationId', authorize('admin', 'hr_recruiter'), screenResume);
router.post('/batch-screen/:jobId', authorize('admin', 'hr_recruiter'), batchScreenResumes);
router.get('/ai-evaluation/:applicationId', authorize('admin', 'hr_recruiter', 'senior_manager'), getAIEvaluation);

module.exports = router;

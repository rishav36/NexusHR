const express = require('express');
const router = express.Router();
const {
  startInterview,
  respondToInterview,
  evaluateInterview,
  getEmployeeInsights,
} = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin', 'hr_recruiter', 'senior_manager'));

router.post('/interview/:applicationId/start', authorize('admin', 'hr_recruiter'), startInterview);
router.post('/interview/:applicationId/respond', authorize('admin', 'hr_recruiter'), respondToInterview);
router.post('/interview/:applicationId/evaluate', authorize('admin', 'hr_recruiter'), evaluateInterview);

router.get('/insights/employee/:employeeId', authorize('admin', 'senior_manager'), getEmployeeInsights);

module.exports = router;

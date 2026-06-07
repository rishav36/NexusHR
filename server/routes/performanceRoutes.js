const express = require('express');
const router = express.Router();
const {
  createReview,
  getMyReviews,
  getEmployeeReviews,
  getAllReviews,
  updateReview,
  getPerformanceStats,
} = require('../controllers/performanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/my', getMyReviews);
router.get('/reviews', authorize('admin', 'senior_manager', 'hr_recruiter'), getAllReviews);
router.get('/stats', authorize('admin', 'senior_manager', 'hr_recruiter'), getPerformanceStats);
router.get('/employee/:employeeId', authorize('admin', 'senior_manager', 'hr_recruiter'), getEmployeeReviews);

router
  .route('/')
  .post(authorize('admin', 'senior_manager', 'hr_recruiter'), createReview);

router
  .route('/:id')
  .put(authorize('admin', 'senior_manager', 'hr_recruiter'), updateReview);

module.exports = router;

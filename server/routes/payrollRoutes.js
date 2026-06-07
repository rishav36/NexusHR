const express = require('express');
const router = express.Router();
const {
  generatePayroll,
  getAllPayroll,
  getMyPayslips,
  getPayrollDetail,
  processPayroll,
  getPayrollStats,
} = require('../controllers/payrollController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/my', getMyPayslips);
router.get('/stats', authorize('admin', 'senior_manager'), getPayrollStats);

router
  .route('/')
  .get(authorize('admin', 'senior_manager', 'hr_recruiter'), getAllPayroll)
  .post(authorize('admin'), generatePayroll);

router.put('/:id/process', authorize('admin'), processPayroll);
router.get('/:id', getPayrollDetail); // Users can view their own details

module.exports = router;

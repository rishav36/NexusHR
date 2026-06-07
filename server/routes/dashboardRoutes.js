const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getManagerDashboard,
  getHRDashboard,
  getEmployeeDashboard,
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/admin', authorize('admin'), getAdminDashboard);
router.get('/manager', authorize('admin', 'senior_manager'), getManagerDashboard);
router.get('/hr', authorize('admin', 'hr_recruiter'), getHRDashboard);
router.get('/employee', getEmployeeDashboard);

module.exports = router;

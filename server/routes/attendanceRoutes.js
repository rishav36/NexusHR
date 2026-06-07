const express = require('express');
const router = express.Router();
const {
  checkIn,
  checkOut,
  getMyAttendance,
  getEmployeeAttendance,
  getAttendanceReport,
  updateAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.get('/my', getMyAttendance);

router.get('/report', authorize('admin', 'senior_manager', 'hr_recruiter'), getAttendanceReport);
router.get('/employee/:employeeId', authorize('admin', 'senior_manager', 'hr_recruiter'), getEmployeeAttendance);
router.put('/:id', authorize('admin', 'hr_recruiter'), updateAttendance);

module.exports = router;

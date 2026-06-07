const express = require('express');
const router = express.Router();
const {
  applyLeave,
  getMyLeaves,
  getPendingLeaves,
  approveRejectLeave,
  getLeaveStats,
} = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', applyLeave);
router.get('/my', getMyLeaves);

router.get('/pending', authorize('admin', 'senior_manager', 'hr_recruiter'), getPendingLeaves);
router.get('/stats', authorize('admin', 'senior_manager', 'hr_recruiter'), getLeaveStats);
router.put('/:id/approve', authorize('admin', 'senior_manager', 'hr_recruiter'), approveRejectLeave);

module.exports = router;

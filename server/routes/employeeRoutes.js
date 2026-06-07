const express = require('express');
const router = express.Router();
const {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
  getEmployeesByDepartment,
} = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/stats', authorize('admin', 'senior_manager', 'hr_recruiter'), getEmployeeStats);
router.get('/department/:department', authorize('admin', 'senior_manager', 'hr_recruiter'), getEmployeesByDepartment);

router
  .route('/')
  .get(authorize('admin', 'senior_manager', 'hr_recruiter'), getEmployees)
  .post(authorize('admin', 'hr_recruiter'), createEmployee);

router
  .route('/:id')
  .get(getEmployee) // All authenticated users can get specific employee details
  .put(authorize('admin', 'hr_recruiter'), updateEmployee)
  .delete(authorize('admin'), deleteEmployee);

module.exports = router;

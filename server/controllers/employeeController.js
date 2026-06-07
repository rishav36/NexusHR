const Employee = require('../models/Employee');
const User = require('../models/User');

/**
 * @desc    Get all employees with pagination, search, and filters
 * @route   GET /api/employees
 * @access  Private (Admin, Senior Manager, HR)
 */
const getEmployees = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      department,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const query = {};

    // Search by name, email, or employeeId
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by department
    if (department) {
      query.department = department;
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate('userId', 'name email role')
        .populate('managerId', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Employee.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: employees,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single employee by ID
 * @route   GET /api/employees/:id
 * @access  Private
 */
const getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('userId', 'name email role department phone avatar')
      .populate('managerId', 'name email');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new employee with associated user account
 * @route   POST /api/employees
 * @access  Private (Admin, HR)
 */
const createEmployee = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      department,
      designation,
      dateOfJoining,
      salary,
      password,
      role,
      bankDetails,
      emergencyContact,
      address,
      skills,
      managerId,
    } = req.body;

    // Check if email is already taken
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    // Create user account
    const user = await User.create({
      name: `${firstName} ${lastName}`,
      email,
      password: password || 'nexushr@123',
      role: role || 'employee',
      department,
      phone,
    });

    // Create employee profile
    const employee = await Employee.create({
      userId: user._id,
      firstName,
      lastName,
      email,
      phone,
      department,
      designation,
      dateOfJoining: dateOfJoining || new Date(),
      salary,
      bankDetails,
      emergencyContact,
      address,
      skills,
      managerId,
    });

    const populatedEmployee = await Employee.findById(employee._id)
      .populate('userId', 'name email role')
      .populate('managerId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      data: populatedEmployee,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update employee
 * @route   PUT /api/employees/:id
 * @access  Private (Admin, HR)
 */
const updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    // Update allowed fields
    const allowedFields = [
      'firstName', 'lastName', 'phone', 'department', 'designation',
      'salary', 'bankDetails', 'emergencyContact', 'address',
      'skills', 'status', 'managerId',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        employee[field] = req.body[field];
      }
    });

    await employee.save();

    // Also update user name if names changed
    if (req.body.firstName || req.body.lastName) {
      await User.findByIdAndUpdate(employee.userId, {
        name: `${employee.firstName} ${employee.lastName}`,
        ...(req.body.department && { department: req.body.department }),
      });
    }

    const updatedEmployee = await Employee.findById(employee._id)
      .populate('userId', 'name email role')
      .populate('managerId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully.',
      data: updatedEmployee,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Soft delete employee (set inactive)
 * @route   DELETE /api/employees/:id
 * @access  Private (Admin)
 */
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    // Soft delete: set status to inactive
    employee.status = 'inactive';
    await employee.save();

    // Also deactivate user account
    await User.findByIdAndUpdate(employee.userId, { isActive: false });

    res.status(200).json({
      success: true,
      message: 'Employee deactivated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get employee statistics
 * @route   GET /api/employees/stats/overview
 * @access  Private (Admin, Senior Manager, HR)
 */
const getEmployeeStats = async (req, res, next) => {
  try {
    const [
      totalEmployees,
      activeEmployees,
      departmentWise,
      recentJoins,
      statusBreakdown,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
      Employee.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Employee.find({ status: 'active' })
        .sort({ dateOfJoining: -1 })
        .limit(5)
        .select('firstName lastName department designation dateOfJoining employeeId'),
      Employee.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees: totalEmployees - activeEmployees,
        departmentWise,
        recentJoins,
        statusBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get employees by department
 * @route   GET /api/employees/department/:department
 * @access  Private
 */
const getEmployeesByDepartment = async (req, res, next) => {
  try {
    const employees = await Employee.find({
      department: { $regex: new RegExp(`^${req.params.department}$`, 'i') },
      status: 'active',
    })
      .populate('userId', 'name email role')
      .sort({ firstName: 1 });

    res.status(200).json({
      success: true,
      data: employees,
      count: employees.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
  getEmployeesByDepartment,
};

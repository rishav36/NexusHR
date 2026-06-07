const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');

/**
 * @desc    Generate payroll for all active employees for a given month/year
 * @route   POST /api/payroll/generate
 * @access  Private (Admin)
 */
const generatePayroll = async (req, res, next) => {
  try {
    const { month, year } = req.body;

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: 'Month and year are required.',
      });
    }

    // Get all active employees
    const employees = await Employee.find({ status: 'active' });

    if (employees.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active employees found.',
      });
    }

    const payrollRecords = [];
    const errors = [];

    for (const emp of employees) {
      try {
        // Check if payroll already exists for this employee/month/year
        const existing = await Payroll.findOne({
          employeeId: emp._id,
          month: parseInt(month),
          year: parseInt(year),
        });

        if (existing) {
          errors.push(`Payroll already exists for ${emp.firstName} ${emp.lastName} (${month}/${year})`);
          continue;
        }

        const basicSalary = emp.salary;

        // Calculate allowances (standard Indian payroll structure)
        const allowances = {
          hra: Math.round(basicSalary * 0.4),      // 40% HRA
          da: Math.round(basicSalary * 0.12),       // 12% DA
          ta: Math.round(basicSalary * 0.08),       // 8% TA
          medical: Math.round(basicSalary * 0.05),  // 5% Medical
        };

        // Calculate deductions
        const deductions = {
          pf: Math.round(basicSalary * 0.12),       // 12% PF
          tax: Math.round(basicSalary * 0.1),        // 10% Tax (simplified)
          insurance: Math.round(basicSalary * 0.02), // 2% Insurance
        };

        const totalAllowances = allowances.hra + allowances.da + allowances.ta + allowances.medical;
        const totalDeductions = deductions.pf + deductions.tax + deductions.insurance;
        const grossSalary = basicSalary + totalAllowances;
        const netSalary = grossSalary - totalDeductions;

        const payroll = await Payroll.create({
          employeeId: emp._id,
          month: parseInt(month),
          year: parseInt(year),
          basicSalary,
          allowances,
          deductions,
          bonuses: 0,
          grossSalary,
          netSalary,
          status: 'pending',
          generatedBy: req.user._id,
        });

        payrollRecords.push(payroll);
      } catch (err) {
        errors.push(`Error generating payroll for ${emp.firstName} ${emp.lastName}: ${err.message}`);
      }
    }

    res.status(201).json({
      success: true,
      message: `Payroll generated for ${payrollRecords.length} employees.`,
      data: {
        generated: payrollRecords.length,
        errors: errors.length,
        errorDetails: errors,
        records: payrollRecords,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all payroll records with filters
 * @route   GET /api/payroll
 * @access  Private (Admin, HR)
 */
const getAllPayroll = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      month,
      year,
      status,
      department,
    } = req.query;

    let query = {};

    if (month) query.month = parseInt(month);
    if (year) query.year = parseInt(year);
    if (status) query.status = status;

    // Department filter requires a join
    let employeeFilter = null;
    if (department) {
      const deptEmployees = await Employee.find({ department }).select('_id');
      employeeFilter = deptEmployees.map((e) => e._id);
      query.employeeId = { $in: employeeFilter };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [records, total] = await Promise.all([
      Payroll.find(query)
        .populate({
          path: 'employeeId',
          select: 'firstName lastName employeeId department designation',
        })
        .populate('generatedBy', 'name')
        .sort({ year: -1, month: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Payroll.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: records,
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
 * @desc    Get current user's payslips
 * @route   GET /api/payroll/my
 * @access  Private
 */
const getMyPayslips = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee profile not found.',
      });
    }

    const { year } = req.query;
    const query = { employeeId: employee._id };
    if (year) query.year = parseInt(year);

    const payslips = await Payroll.find(query)
      .sort({ year: -1, month: -1 })
      .populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId department designation',
      });

    res.status(200).json({
      success: true,
      data: payslips,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single payroll record
 * @route   GET /api/payroll/:id
 * @access  Private
 */
const getPayrollDetail = async (req, res, next) => {
  try {
    const payroll = await Payroll.findById(req.params.id)
      .populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId department designation salary bankDetails',
      })
      .populate('generatedBy', 'name email');

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: 'Payroll record not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: payroll,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Process payroll (update status to processed/paid)
 * @route   PUT /api/payroll/:id/process
 * @access  Private (Admin)
 */
const processPayroll = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['processed', 'paid'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be "processed" or "paid".',
      });
    }

    const payroll = await Payroll.findById(req.params.id);

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: 'Payroll record not found.',
      });
    }

    payroll.status = status;
    if (status === 'paid') {
      payroll.payDate = new Date();
    }

    await payroll.save();

    res.status(200).json({
      success: true,
      message: `Payroll status updated to ${status}.`,
      data: payroll,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get payroll statistics
 * @route   GET /api/payroll/stats/overview
 * @access  Private (Admin)
 */
const getPayrollStats = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const [monthlyTotals, departmentBreakdown, statusBreakdown, yearTotal] = await Promise.all([
      // Monthly totals for the year
      Payroll.aggregate([
        { $match: { year: parseInt(year) } },
        {
          $group: {
            _id: '$month',
            totalGross: { $sum: '$grossSalary' },
            totalNet: { $sum: '$netSalary' },
            totalDeductions: {
              $sum: {
                $add: ['$deductions.pf', '$deductions.tax', '$deductions.insurance'],
              },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      // Department breakdown
      Payroll.aggregate([
        { $match: { year: parseInt(year) } },
        {
          $lookup: {
            from: 'employees',
            localField: 'employeeId',
            foreignField: '_id',
            as: 'employee',
          },
        },
        { $unwind: '$employee' },
        {
          $group: {
            _id: '$employee.department',
            totalNet: { $sum: '$netSalary' },
            totalGross: { $sum: '$grossSalary' },
            employeeCount: { $addToSet: '$employeeId' },
          },
        },
        {
          $project: {
            _id: 1,
            totalNet: 1,
            totalGross: 1,
            employeeCount: { $size: '$employeeCount' },
          },
        },
        { $sort: { totalGross: -1 } },
      ]),
      // Status breakdown
      Payroll.aggregate([
        { $match: { year: parseInt(year) } },
        { $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$netSalary' } } },
      ]),
      // Year total
      Payroll.aggregate([
        { $match: { year: parseInt(year) } },
        {
          $group: {
            _id: null,
            totalGrossSalary: { $sum: '$grossSalary' },
            totalNetSalary: { $sum: '$netSalary' },
            totalBonuses: { $sum: '$bonuses' },
            recordCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        year: parseInt(year),
        monthlyTotals,
        departmentBreakdown,
        statusBreakdown,
        yearTotal: yearTotal[0] || {
          totalGrossSalary: 0,
          totalNetSalary: 0,
          totalBonuses: 0,
          recordCount: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generatePayroll,
  getAllPayroll,
  getMyPayslips,
  getPayrollDetail,
  processPayroll,
  getPayrollStats,
};

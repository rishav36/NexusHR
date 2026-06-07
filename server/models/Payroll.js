const mongoose = require('mongoose');

/**
 * Payroll Schema
 * Monthly payroll with salary breakdown, allowances, deductions
 */
const payrollSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
    },
    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: [1, 'Month must be between 1-12'],
      max: [12, 'Month must be between 1-12'],
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [2020, 'Year must be 2020 or later'],
    },
    basicSalary: {
      type: Number,
      required: [true, 'Basic salary is required'],
      min: [0, 'Basic salary cannot be negative'],
    },
    allowances: {
      hra: { type: Number, default: 0 },
      da: { type: Number, default: 0 },
      ta: { type: Number, default: 0 },
      medical: { type: Number, default: 0 },
    },
    deductions: {
      pf: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      insurance: { type: Number, default: 0 },
    },
    bonuses: {
      type: Number,
      default: 0,
    },
    grossSalary: {
      type: Number,
      required: true,
      min: [0, 'Gross salary cannot be negative'],
    },
    netSalary: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'processed', 'paid'],
        message: '{VALUE} is not a valid payroll status',
      },
      default: 'pending',
    },
    payDate: {
      type: Date,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Unique index: one payroll record per employee per month/year
payrollSchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', payrollSchema);

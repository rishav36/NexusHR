const mongoose = require('mongoose');

/**
 * Job Posting Schema
 * Recruitment job postings with requirements and status tracking
 */
const jobPostingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    requirements: [
      {
        type: String,
        trim: true,
      },
    ],
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    experience: {
      type: String,
      trim: true,
    },
    salaryRange: {
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
    },
    location: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: {
        values: ['full_time', 'part_time', 'contract'],
        message: '{VALUE} is not a valid job type',
      },
      default: 'full_time',
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'closed', 'on_hold'],
        message: '{VALUE} is not a valid job status',
      },
      default: 'open',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Posted by user is required'],
    },
    deadline: {
      type: Date,
    },
    applicationsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for searching/filtering
jobPostingSchema.index({ status: 1, department: 1 });
jobPostingSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('JobPosting', jobPostingSchema);

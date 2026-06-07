const mongoose = require('mongoose');

/**
 * Application Schema
 * Job applications with AI-powered screening and interview tracking
 */
const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobPosting',
      required: [true, 'Job posting reference is required'],
    },
    candidateName: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true,
      maxlength: [100, 'Candidate name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    resumeUrl: {
      type: String,
      trim: true,
    },
    resumeText: {
      type: String,
    },
    coverLetter: {
      type: String,
      trim: true,
    },
    aiScore: {
      type: Number,
      min: [0, 'AI score must be between 0-100'],
      max: [100, 'AI score must be between 0-100'],
    },
    aiEvaluation: {
      overallFit: { type: Number, min: 0, max: 100 },
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      recommendation: {
        type: String,
        enum: ['strong_hire', 'hire', 'maybe', 'no_hire'],
      },
      skillMatch: [
        {
          skill: { type: String },
          matched: { type: Boolean },
        },
      ],
      experienceMatch: { type: String },
      educationMatch: { type: String },
      summary: { type: String },
    },
    interviewStatus: {
      type: String,
      enum: {
        values: ['pending', 'screened', 'shortlisted', 'interviewed', 'hired', 'rejected'],
        message: '{VALUE} is not a valid interview status',
      },
      default: 'pending',
    },
    aiChatHistory: [
      {
        role: {
          type: String,
          enum: ['user', 'model'],
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for quick lookups
applicationSchema.index({ jobId: 1, interviewStatus: 1 });
applicationSchema.index({ email: 1 });
applicationSchema.index({ aiScore: -1 });

module.exports = mongoose.model('Application', applicationSchema);

const mongoose = require('mongoose');

/**
 * Performance Schema
 * Employee performance reviews with multi-dimensional ratings and goals
 */
const performanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer reference is required'],
    },
    period: {
      type: String,
      required: [true, 'Review period is required'],
      trim: true,
    },
    ratings: {
      productivity: {
        type: Number,
        min: [1, 'Rating must be between 1-5'],
        max: [5, 'Rating must be between 1-5'],
        required: true,
      },
      quality: {
        type: Number,
        min: [1, 'Rating must be between 1-5'],
        max: [5, 'Rating must be between 1-5'],
        required: true,
      },
      teamwork: {
        type: Number,
        min: [1, 'Rating must be between 1-5'],
        max: [5, 'Rating must be between 1-5'],
        required: true,
      },
      communication: {
        type: Number,
        min: [1, 'Rating must be between 1-5'],
        max: [5, 'Rating must be between 1-5'],
        required: true,
      },
      leadership: {
        type: Number,
        min: [1, 'Rating must be between 1-5'],
        max: [5, 'Rating must be between 1-5'],
        required: true,
      },
    },
    overallScore: {
      type: Number,
      min: [1, 'Overall score must be between 1-5'],
      max: [5, 'Overall score must be between 1-5'],
    },
    goals: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        description: {
          type: String,
          trim: true,
        },
        status: {
          type: String,
          enum: ['pending', 'in_progress', 'completed'],
          default: 'pending',
        },
        weightage: {
          type: Number,
          default: 0,
          min: 0,
          max: 100,
        },
      },
    ],
    feedback: {
      type: String,
      trim: true,
    },
    strengths: {
      type: String,
      trim: true,
    },
    improvements: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'submitted', 'reviewed'],
        message: '{VALUE} is not a valid review status',
      },
      default: 'draft',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Pre-save hook to compute overall score as average of all ratings
 */
performanceSchema.pre('save', function (next) {
  if (this.ratings) {
    const { productivity, quality, teamwork, communication, leadership } = this.ratings;
    const scores = [productivity, quality, teamwork, communication, leadership].filter(
      (s) => s != null
    );
    if (scores.length > 0) {
      this.overallScore = parseFloat(
        (scores.reduce((sum, s) => sum + s, 0) / scores.length).toFixed(2)
      );
    }
  }
  next();
});

module.exports = mongoose.model('Performance', performanceSchema);

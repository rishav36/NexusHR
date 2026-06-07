const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Application = require('./models/Application');
const JobPosting = require('./models/JobPosting');
const aiService = require('./services/aiService');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const testAI = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const app = await Application.findOne({ interviewStatus: 'pending' }).populate('jobId');
    if (!app) {
      console.log('No pending applications to test');
      process.exit(0);
    }

    console.log('Testing AI screening for:', app.candidateName);
    const evaluation = await aiService.screenResume(app.resumeText, app.jobId);
    console.log('AI Evaluation Success:', evaluation.overallFit);

    app.aiScore = evaluation.overallFit;
    app.aiEvaluation = evaluation;
    app.interviewStatus = 'screened';
    await app.save();

    console.log('Application screened successfully.');
    process.exit(0);
  } catch (error) {
    console.error('AI Error:', error.message);
    process.exit(1);
  }
};

testAI();

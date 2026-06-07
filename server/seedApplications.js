const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const JobPosting = require('./models/JobPosting');
const Application = require('./models/Application');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const seedApplications = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    const job = await JobPosting.findOne({ status: 'open', department: 'Engineering' });
    if (!job) {
      console.log('No open Engineering job found');
      process.exit(1);
    }

    const exists = await Application.findOne({ email: 'alex.developer@example.com' });
    if (exists) {
      console.log('Application already exists');
      process.exit(0);
    }

    const sampleResumeText = `
ALEX DEVELOPER
alex.developer@example.com | 555-0192

EXPERIENCE
Software Engineer - Tech Corp (2020 - Present)
- Developed scalable web applications using React and Node.js.
- Improved database query performance by 40% using MongoDB indexing.
- Led a team of 3 junior developers.

Junior Developer - Web Solutions (2018 - 2020)
- Maintained legacy PHP codebase and migrated to MERN stack.
- Built RESTful APIs using Express.js.

EDUCATION
B.S. Computer Science - State University (2014 - 2018)

SKILLS
React, Node.js, Express, MongoDB, JavaScript, TypeScript, Git
    `;

    const application1 = await Application.create({
      jobId: job._id,
      candidateName: 'Alex Developer',
      email: 'alex.developer@example.com',
      phone: '555-0192',
      resumeText: sampleResumeText,
      interviewStatus: 'pending'
    });

    const sampleResumeText2 = `
SAMANTHA SMITH
sam.smith@example.com | 555-9988

EXPERIENCE
Frontend Developer - Creative Agency (2022 - Present)
- Built pixel-perfect UIs using React and TailwindCSS.
- Collaborated with designers to implement responsive layouts.

Marketing Intern - AdGroup (2021)
- Managed social media campaigns.

EDUCATION
B.A. Graphic Design - Arts College (2017 - 2021)

SKILLS
HTML, CSS, React, Figma, Photoshop
    `;

    const application2 = await Application.create({
      jobId: job._id,
      candidateName: 'Samantha Smith',
      email: 'sam.smith@example.com',
      phone: '555-9988',
      resumeText: sampleResumeText2,
      interviewStatus: 'pending'
    });

    job.applicationsCount += 2;
    await job.save();

    console.log('Successfully seeded 2 applications for job:', job.title);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedApplications();

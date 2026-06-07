const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');
const Performance = require('../models/Performance');
const JobPosting = require('../models/JobPosting');
const Leave = require('../models/Leave');

dotenv.config({ path: require('path').resolve(__dirname, '../.env') });

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding');

    // Clear existing data
    await User.deleteMany();
    await Employee.deleteMany();
    await Attendance.deleteMany();
    await Payroll.deleteMany();
    await Performance.deleteMany();
    await JobPosting.deleteMany();
    await Leave.deleteMany();
    console.log('Database Cleared');

    // Create Admin User
    const adminUser = await User.create({
      name: 'Rajesh Kumar',
      email: 'admin@nexushr.com',
      password: 'password123',
      role: 'admin',
      department: 'Management',
      phone: '+91 9876543210'
    });

    // Create Manager User
    const managerUser = await User.create({
      name: 'Priya Sharma',
      email: 'manager@nexushr.com',
      password: 'password123',
      role: 'senior_manager',
      department: 'Engineering',
      phone: '+91 9876543211'
    });

    // Create HR User
    const hrUser = await User.create({
      name: 'Anita Desai',
      email: 'hr@nexushr.com',
      password: 'password123',
      role: 'hr_recruiter',
      department: 'Human Resources',
      phone: '+91 9876543212'
    });

    // Create Employees
    const employeeData = [
      {
        name: 'Rahul Verma',
        email: 'rahul.verma@nexushr.com',
        department: 'Engineering',
        designation: 'Software Engineer',
      },
      {
        name: 'Neha Gupta',
        email: 'neha.gupta@nexushr.com',
        department: 'Marketing',
        designation: 'Marketing Executive',
      },
      {
        name: 'Arjun Singh',
        email: 'arjun.singh@nexushr.com',
        department: 'Finance',
        designation: 'Financial Analyst',
      }
    ];

    for (let data of employeeData) {
      const user = await User.create({
        name: data.name,
        email: data.email,
        password: 'password123',
        role: 'employee',
        department: data.department,
        phone: '+91 9000000000'
      });

      await Employee.create({
        userId: user._id,
        firstName: data.name.split(' ')[0],
        lastName: data.name.split(' ')[1] || '',
        email: data.email,
        department: data.department,
        designation: data.designation,
        dateOfJoining: new Date(2025, 0, 15),
        salary: 80000,
        managerId: managerUser._id
      });
    }

    // Create Job Postings
    await JobPosting.create([
      {
        title: 'Senior React Developer',
        department: 'Engineering',
        description: 'We are looking for an experienced React Developer...',
        requirements: ['5+ years experience', 'React', 'Node.js', 'MERN'],
        skills: ['React', 'JavaScript', 'TypeScript'],
        experience: '5-8 years',
        salaryRange: { min: 1000000, max: 2000000 },
        location: 'Bangalore',
        type: 'full_time',
        status: 'open',
        postedBy: hrUser._id,
        deadline: new Date(2026, 7, 30)
      },
      {
        title: 'Marketing Manager',
        department: 'Marketing',
        description: 'Looking for a dynamic Marketing Manager...',
        requirements: ['MBA in Marketing', 'Digital Marketing', 'SEO'],
        skills: ['Marketing', 'SEO', 'Leadership'],
        experience: '4-6 years',
        salaryRange: { min: 800000, max: 1500000 },
        location: 'Mumbai',
        type: 'full_time',
        status: 'open',
        postedBy: hrUser._id,
        deadline: new Date(2026, 8, 15)
      }
    ]);

    console.log('Seed Data Inserted Successfully');
    process.exit();
  } catch (error) {
    console.error('Error with Seeding Data:', error);
    process.exit(1);
  }
};

seedDB();

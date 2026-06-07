const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('./models/User');
const Employee = require('./models/Employee');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const createAdminEmployees = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    const admin = await User.findOne({ role: 'admin' });
    const hr = await User.findOne({ role: 'hr_recruiter' });
    const manager = await User.findOne({ role: 'senior_manager' });

    for (const u of [admin, hr, manager]) {
      if (!u) continue;
      const emp = await Employee.findOne({ userId: u._id });
      if (!emp) {
        await Employee.create({
          userId: u._id,
          employeeId: `EMP-${Math.floor(Math.random() * 9000) + 1000}`,
          firstName: u.name.split(' ')[0],
          lastName: u.name.split(' ').slice(1).join(' ') || '',
          email: u.email,
          department: u.department || 'Management',
          designation: u.role,
          dateOfJoining: new Date(),
          salary: 100000,
        });
        console.log(`Created Employee for ${u.name}`);
      } else {
        console.log(`Employee already exists for ${u.name}`);
      }
    }
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

createAdminEmployees();

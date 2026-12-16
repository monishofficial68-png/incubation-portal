const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = await Admin.findOne({ email: 'admin@incubation.edu' });
    if (existing) {
      console.log('Admin already exists!');
      process.exit();
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);
    await Admin.create({
      name: 'Incubation Coordinator',
      email: 'admin@incubation.edu',
      password: hashedPassword,
      academicYear: '2026-2027',
    });

    console.log('Default Admin Created: admin@incubation.edu / admin123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedAdmin();

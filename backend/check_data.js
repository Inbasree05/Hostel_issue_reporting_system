require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Hostel = require('./src/models/Hostel');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management');
  console.log('--- Students ---');
  const students = await User.find({ role: 'student' }).populate('hostelId', 'name');
  students.forEach(s => {
    console.log(`- Name: ${s.name}, Hostel: ${s.hostelId ? s.hostelId.name : 'NONE'} (${s.hostelId ? s.hostelId._id : ''})`);
  });
  console.log('--- Hostels ---');
  const hostels = await Hostel.find();
  hostels.forEach(h => {
    console.log(`- ${h.name}: ${h._id}`);
  });
  await mongoose.disconnect();
}
check();

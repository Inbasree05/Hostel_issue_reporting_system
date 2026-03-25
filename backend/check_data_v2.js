require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Hostel = require('./src/models/Hostel');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management');
  
  const hostels = await Hostel.find();
  console.log('--- Hostels ---');
  hostels.forEach(h => console.log(`${h.name}: ${h._id}`));

  const students = await User.find({ role: 'student' }).select('name email hostelId');
  console.log('\n--- All Students ---');
  students.forEach(s => {
    console.log(`- ${s.name} (${s.email}) -> HostelID: ${s.hostelId}`);
  });
  
  await mongoose.disconnect();
}
check();

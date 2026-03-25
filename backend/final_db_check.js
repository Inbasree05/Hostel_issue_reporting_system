require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Hostel = require('./src/models/Hostel');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management');
  
  console.log('--- Hostels and their Caretakers ---');
  const hostels = await Hostel.find().populate('caretakerId', 'name email');
  hostels.forEach(h => {
    console.log(`Hostel: ${h.name} (${h._id})`);
    console.log(`  Caretaker (from Hostel.caretakerId): ${h.caretakerId ? h.caretakerId.name : 'NONE'}`);
  });

  console.log('\n--- Caretakers and their Hostels ---');
  const caretakers = await User.find({ role: 'caretaker' });
  caretakers.forEach(c => {
    console.log(`Caretaker: ${c.name} (${c._id})`);
    console.log(`  Hostel (from User.hostelId): ${c.hostelId || 'NULL'}`);
  });

  console.log('\n--- Students ---');
  const students = await User.find({ role: 'student' });
  students.forEach(s => {
    console.log(`Student: ${s.name} (${s.email}) -> Hostel: ${s.hostelId || 'NULL'}`);
  });
  
  await mongoose.disconnect();
}
check();

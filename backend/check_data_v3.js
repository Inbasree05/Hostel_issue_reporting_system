require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Hostel = require('./src/models/Hostel');
const fs = require('fs');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management');
  
  const hostels = await Hostel.find();
  const students = await User.find({ role: 'student' }).select('name email hostelId');
  
  let output = '--- Hostels ---\n';
  hostels.forEach(h => {
    output += `${h.name}: ${h._id} (Caretaker: ${h.caretakerId})\n`;
  });
  
  output += '\n--- Students ---\n';
  students.forEach(s => {
    output += `- ${s.name} (${s.email}) -> HostelID: ${s.hostelId}\n`;
  });
  
  fs.writeFileSync('db_check.txt', output);
  console.log('Results written to db_check.txt');
  await mongoose.disconnect();
}
check();

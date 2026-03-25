require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Hostel = require('./src/models/Hostel');

async function fix() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management');
  
  const womensHostel = await Hostel.findOne({ name: /Women/i });
  if (!womensHostel) {
     console.log('Women\'s Hostel not found');
     return;
  }
  
  const caretakerId = womensHostel.caretakerId;
  console.log(`Found Women's Hostel: ${womensHostel._name} (${womensHostel._id})`);
  console.log(`Target Caretaker ID: ${caretakerId}`);

  if (caretakerId) {
    const updated = await User.findByIdAndUpdate(caretakerId, { hostelId: womensHostel._id }, { new: true });
    console.log('Updated Caretaker hostelId:', updated.hostelId);
  } else {
    console.log('No caretaker assigned to this hostel in Hostel record');
  }
  
  await mongoose.disconnect();
}
fix();

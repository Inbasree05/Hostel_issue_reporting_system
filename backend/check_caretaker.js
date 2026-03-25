require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management');
  
  const caretakerId = '69ba2bf254de468142839650';
  const caretaker = await User.findById(caretakerId);
  console.log('--- Caretaker Profile ---');
  console.log(JSON.stringify(caretaker, null, 2));
  
  await mongoose.disconnect();
}
check();

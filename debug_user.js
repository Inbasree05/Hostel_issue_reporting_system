const mongoose = require('mongoose');
const User = require('./backend/src/models/User');
require('dotenv').config({ path: './backend/.env' });

async function checkUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management');
        const user = await User.findOne({ email: 'jeevashreg.23it@kongu.edu' });
        if (user) {
            console.log('User found:', JSON.stringify(user, null, 2));
        } else {
            console.log('User NOT found');
            const allUsers = await User.find().select('email rollNumber');
            console.log('Current users in DB:', allUsers.map(u => u.email).join(', '));
        }
    } catch (err) {
        console.error(err);
    } finally {
        mongoose.connection.close();
    }
}

checkUser();

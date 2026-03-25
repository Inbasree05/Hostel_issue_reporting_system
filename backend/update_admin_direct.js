const mongoose = require('mongoose');

// Use the Atlas connection string directly
const uri = "mongodb+srv://inba:inba123@cluster-hostel.dbpsq4u.mongodb.net/hostel-management?retryWrites=true&w=majority";

async function run() {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB Atlas');

    // Define a minimal User model for the update
    const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
      email: String,
      role: String
    }, { collection: 'users' }));

    const result = await User.updateOne(
      { role: 'admin' },
      { $set: { email: 'inbasrees.23it@kongu.edu' } }
    );
    
    console.log('Update result:', JSON.stringify(result));
    
    if (result.matchedCount > 0) {
      console.log('Admin record found.');
      if (result.modifiedCount > 0) {
        console.log('Admin email updated successfully!');
      } else {
        console.log('Admin email was already correct.');
      }
    } else {
      console.log('CRITICAL: No admin user found in database!');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error during database update:', err);
    process.exit(1);
  }
}

run();

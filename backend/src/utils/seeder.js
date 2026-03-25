require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Hostel = require('../models/Hostel');
const Room = require('../models/Room');
const Issue = require('../models/Issue');
const MessMenu = require('../models/MessMenu');

// MongoDB connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-management', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Seed data
const seedData = async () => {
  try {
    // Clear existing data
    // await User.deleteMany({});
    // await Hostel.deleteMany({});
    // await Room.deleteMany({});
    // await Issue.deleteMany({});
    // await MessMenu.deleteMany({});

    console.log('Cleared existing data');

    // Create admin
    const admin = await User.create({
      name: 'Inba Admin',
      email: 'inbasrees.23it@kongu.edu',
      password: '1234',
      role: 'admin',
    });

    // Create hostels
    const hostel1 = await Hostel.create({
      name: 'Kongu Men\'s Hostel',
      address: 'Kongu Engineering College Campus',
      city: 'Erode',
      state: 'Tamil Nadu',
      pincode: '638060',
      totalRooms: 100,
      occupiedRooms: 0,
      contactNumber: '04296-220000',
      email: 'kmh@kongu.edu',
      amenities: ['WiFi', 'Mess', 'Gym', 'Library', 'Sports'],
    });

    const hostel2 = await Hostel.create({
      name: 'Kongu Women\'s Hostel',
      address: 'Kongu Engineering College Campus',
      city: 'Erode',
      state: 'Tamil Nadu',
      pincode: '638060',
      totalRooms: 80,
      occupiedRooms: 0,
      contactNumber: '04296-220001',
      email: 'kwh@kongu.edu',
      amenities: ['WiFi', 'Mess', 'Gym', 'Library', 'Security'],
    });

    const hostel3 = await Hostel.create({
      name: 'Kongu International Hostel',
      address: 'Kongu Engineering College Campus',
      city: 'Erode',
      state: 'Tamil Nadu',
      pincode: '638060',
      totalRooms: 120,
      occupiedRooms: 0,
      contactNumber: '04296-220002',
      email: 'kih@kongu.edu',
      amenities: ['WiFi', 'Mess', 'Gym', 'Library', 'AC Rooms', 'Sports'],
    });

    // Create caretakers
    const caretaker1 = await User.create({
      name: 'Mownishaa Caretaker',
      email: 'mownishaa@kongu.edu',
      password: '1234',
      role: 'caretaker',
      hostelId: hostel1._id,
      department: 'Maintenance',
      employeeId: 'CT001',
    });

    const caretaker2 = await User.create({
      name: 'Priya Caretaker',
      email: 'priya@kongu.edu',
      password: '1234',
      role: 'caretaker',
      hostelId: hostel2._id,
      department: 'Cleaning',
      employeeId: 'CT002',
    });

    const caretaker3 = await User.create({
      name: 'Ravi Caretaker',
      email: 'ravi@kongu.edu',
      password: '1234',
      role: 'caretaker',
      hostelId: hostel3._id,
      department: 'Electrical',
      employeeId: 'CT003',
    });

    // Update hostels with caretakers
    hostel1.caretakerId = caretaker1._id;
    hostel2.caretakerId = caretaker2._id;
    hostel3.caretakerId = caretaker3._id;

    await hostel1.save();
    await hostel2.save();
    await hostel3.save();

    // Create rooms for each hostel
    const rooms = [];

    // Rooms for hostel1 (Kongu Men's Hostel)
    for (let floor = 1; floor <= 3; floor++) {
      for (let room = 1; room <= 10; room++) {
        const roomNumber = `${floor}0${room}`;
        rooms.push({
          roomNumber,
          hostelId: hostel1._id,
          capacity: 2,
          floor,
          roomType: 'double',
        });
      }
    }

    // Rooms for hostel2 (Kongu Women's Hostel)
    for (let floor = 1; floor <= 2; floor++) {
      for (let room = 1; room <= 8; room++) {
        const roomNumber = `W${floor}0${room}`;
        rooms.push({
          roomNumber,
          hostelId: hostel2._id,
          capacity: 2,
          floor,
          roomType: 'double',
        });
      }
    }

    // Rooms for hostel3 (Kongu International Hostel)
    for (let floor = 1; floor <= 4; floor++) {
      for (let room = 1; room <= 6; room++) {
        const roomNumber = `I${floor}0${room}`;
        rooms.push({
          roomNumber,
          hostelId: hostel3._id,
          capacity: 1,
          floor,
          roomType: 'single',
        });
      }
    }

    const createdRooms = await Room.insertMany(rooms);
    console.log(`Created ${createdRooms.length} rooms`);

    const students = [
      {
        name: 'John Student',
        email: 'john@kongu.edu',
        password: '1234',
        role: 'student',
        hostelId: hostel1._id,
        roomId: createdRooms[0]._id,
        roomNumber: createdRooms[0].roomNumber,
        rollNumber: '21CS001',
        course: 'Computer Science',
        year: '3rd Year',
        guardianName: 'John Parent',
        guardianPhone: '9876543210',
      },
      {
        name: 'Alice Student',
        email: 'alice@kongu.edu',
        password: '1234',
        role: 'student',
        hostelId: hostel2._id,
        roomId: createdRooms[30]._id,
        roomNumber: createdRooms[30].roomNumber,
        rollNumber: '21EC001',
        course: 'Electronics',
        year: '2nd Year',
        guardianName: 'Alice Parent',
        guardianPhone: '9876543211',
      },
      {
        name: 'Bob Student',
        email: 'bob@kongu.edu',
        password: '1234',
        role: 'student',
        hostelId: hostel3._id,
        roomId: createdRooms[50]._id,
        roomNumber: createdRooms[50].roomNumber,
        rollNumber: '21ME001',
        course: 'Mechanical',
        year: '4th Year',
        guardianName: 'Bob Parent',
        guardianPhone: '9876543212',
      },
    ];

    const createdStudents = await User.insertMany(students);

    // Update rooms with students
    await Room.findByIdAndUpdate(createdRooms[0]._id, {
      $push: { occupiedBy: createdStudents[0]._id },
      currentOccupancy: 1,
    });

    await Room.findByIdAndUpdate(createdRooms[30]._id, {
      $push: { occupiedBy: createdStudents[1]._id },
      currentOccupancy: 1,
    });

    await Room.findByIdAndUpdate(createdRooms[50]._id, {
      $push: { occupiedBy: createdStudents[2]._id },
      currentOccupancy: 1,
    });

    // Create sample issues
    const issues = [
      {
        studentId: createdStudents[0]._id,
        hostelId: hostel1._id,
        title: 'Leaking faucet in bathroom',
        description: 'The faucet in the bathroom has been leaking continuously for the past 2 days. Water is being wasted.',
        category: 'maintenance',
        priority: 'medium',
        status: 'pending',
      },
      {
        studentId: createdStudents[1]._id,
        hostelId: hostel2._id,
        title: 'AC not working in room',
        description: 'The air conditioner in my room is not cooling properly. It makes strange noises.',
        category: 'utilities',
        priority: 'high',
        status: 'pending',
      },
      {
        studentId: createdStudents[2]._id,
        hostelId: hostel3._id,
        title: 'WiFi connection issues',
        description: 'The WiFi connection in my room is very weak and keeps disconnecting frequently.',
        category: 'utilities',
        priority: 'medium',
        status: 'pending',
      },
    ];

    await Issue.insertMany(issues);

    // Update hostel occupancy
    hostel1.occupiedRooms = 1;
    hostel2.occupiedRooms = 1;
    hostel3.occupiedRooms = 1;

    await hostel1.save();
    await hostel2.save();
    await hostel3.save();

    console.log('Database seeded successfully!');
    console.log('\n=== Login Credentials ===');
    console.log('Admin: inbasrees.23it@kongu.edu / 1234');
    console.log('Caretaker 1: mownishaa@kongu.edu / 1234');
    console.log('Caretaker 2: priya@kongu.edu / 1234');
    console.log('Caretaker 3: ravi@kongu.edu / 1234');
    console.log('Student 1: john@kongu.edu / 1234');
    console.log('Student 2: alice@kongu.edu / 1234');
    console.log('Student 3: bob@kongu.edu / 1234');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run seeder
const runSeeder = async () => {
  await connectDB();
  await seedData();
  process.exit(0);
};

runSeeder();

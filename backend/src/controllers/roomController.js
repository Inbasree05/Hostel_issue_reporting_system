const Room = require('../models/Room');
const User = require('../models/User');
const Hostel = require('../models/Hostel');

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private/Admin
exports.createRoom = async (req, res) => {
  try {
    const { roomNumber, hostelId, capacity } = req.body;

    const roomExists = await Room.findOne({ roomNumber, hostelId });
    if (roomExists) {
      return res.status(400).json({ message: 'Room already exists in this hostel' });
    }

    const room = await Room.create({
      roomNumber,
      hostelId,
      capacity: capacity || 3
    });

    res.status(201).json({
      success: true,
      room
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all rooms for a hostel
// @route   GET /api/rooms/hostel/:hostelId
// @access  Private
exports.getRoomsByHostel = async (req, res) => {
  try {
    const rooms = await Room.find({ hostelId: req.params.hostelId })
      .populate('students', 'name email rollNumber');

    res.status(200).json({
      success: true,
      count: rooms.length,
      rooms
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Assign student to room
// @route   POST /api/rooms/assign
// @access  Private/Admin/Caretaker
exports.assignStudentToRoom = async (req, res) => {
  try {
    const { roomId, studentId } = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.students.length >= room.capacity) {
      return res.status(400).json({ message: 'Room is already at full capacity' });
    }

    if (room.students.includes(studentId)) {
      return res.status(400).json({ message: 'Student is already assigned to this room' });
    }

    // Check if student is already in another room
    const existingRoom = await Room.findOne({ students: studentId });
    if (existingRoom) {
      // Remove student from old room
      existingRoom.students = existingRoom.students.filter(id => id.toString() !== studentId);
      await existingRoom.save();
    }

    // Add to new room
    room.students.push(studentId);
    await room.save();

    // Update user record
    await User.findByIdAndUpdate(studentId, {
      roomNumber: room.roomNumber,
      hostelId: room.hostelId
    });

    res.status(200).json({
      success: true,
      message: 'Student assigned to room successfully',
      room
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Remove student from room
// @route   POST /api/rooms/remove
// @access  Private/Admin/Caretaker
exports.removeStudentFromRoom = async (req, res) => {
  try {
    const { roomId, studentId } = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    room.students = room.students.filter(id => id.toString() !== studentId);
    await room.save();

    // Update user record
    await User.findByIdAndUpdate(studentId, { roomNumber: null });

    res.status(200).json({
      success: true,
      message: 'Student removed from room successfully',
      room
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

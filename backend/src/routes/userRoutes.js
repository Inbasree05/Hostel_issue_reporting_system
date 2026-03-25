const express = require('express');
const User = require('../models/User');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} = require('../controllers/userController');

const router = express.Router();

/**
 * @swagger
 * /users/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.get('/notifications', authMiddleware, getNotifications);

/**
 * @swagger
 * /users/notifications/{id}/read:
 *   put:
 *     summary: Mark notification as read
 *     tags: [Users]
 */
router.put('/notifications/:id/read', authMiddleware, markNotificationRead);

/**
 * @swagger
 * /users/notifications/read-all:
 *   put:
 *     summary: Mark all notifications as read
 *     tags: [Users]
 */
router.put('/notifications/read-all', authMiddleware, markAllNotificationsRead);

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create new user (Admin only)
 *     tags: [Users]
 */
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const {
      name, email, password, role, hostelId, roomNumber, rollNumber,
      course, year, phone, guardianName, guardianPhone, department, employeeId
    } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    if (role === 'student' && !hostelId) {
      return res.status(400).json({ message: 'Hostel is required for students' });
    }

    const user = new User({
      name, email, password, role, hostelId, roomNumber, rollNumber,
      course, year, phone, guardianName, guardianPhone, department, employeeId
    });
    await user.save();

    if (role === 'student' && hostelId) {
      const Hostel = require('../models/Hostel');
      await Hostel.findByIdAndUpdate(hostelId, { $inc: { occupiedRooms: 1 } });
    }

    await user.populate('hostelId', 'name address');

    res.status(201).json({
      message: 'User created successfully',
      user: user.toObject({ versionKey: false, transform: (doc) => { delete doc.password; return doc; } })
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
});

router.get('/students', authMiddleware, roleMiddleware(['admin', 'caretaker']), async (req, res) => {
  try {
    const { hostelId } = req.query;
    let filter = { role: 'student' };

    if (req.userRole === 'admin' && hostelId) {
      filter.hostelId = hostelId;
    } else if (req.userRole === 'caretaker') {
      filter.hostelId = req.user.hostelId;
    }

    const students = await User.find(filter)
      .select('-password')
      .populate('hostelId', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({ students });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
});

router.get('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('hostelId', 'name');
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').populate('hostelId', 'name');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.userId !== req.params.id && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, phone, profileImage, isActive, roomNumber, course, hostelId } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (profileImage) user.profileImage = profileImage;
    if (roomNumber) user.roomNumber = roomNumber;
    if (course) user.course = course;
    if (hostelId !== undefined) user.hostelId = hostelId;
    if (typeof isActive === 'boolean' && req.userRole === 'admin') user.isActive = isActive;

    await user.save();
    res.status(200).json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  createRoom,
  getRoomsByHostel,
  assignStudentToRoom,
  removeStudentFromRoom
} = require('../controllers/roomController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/hostel/:hostelId', getRoomsByHostel);

// Admin/Caretaker only routes
router.post('/', roleMiddleware(['admin']), createRoom);
router.post('/assign', roleMiddleware(['admin', 'caretaker']), assignStudentToRoom);
router.post('/remove', roleMiddleware(['admin', 'caretaker']), removeStudentFromRoom);

module.exports = router;

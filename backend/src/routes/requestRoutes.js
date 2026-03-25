const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Student routes
router.post('/', authMiddleware, roleMiddleware(['student']), requestController.createRequest);
router.get('/my', authMiddleware, roleMiddleware(['student']), requestController.getStudentRequests);

// Caretaker/Admin routes
router.get('/hostel', authMiddleware, roleMiddleware(['caretaker', 'admin']), requestController.getHostelRequests);
router.put('/:id/status', authMiddleware, roleMiddleware(['caretaker', 'admin']), requestController.updateRequestStatus);

module.exports = router;

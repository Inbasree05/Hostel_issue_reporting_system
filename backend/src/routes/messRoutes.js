const express = require('express');
const router = express.Router();
const messController = require('../controllers/messController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Common routes
router.get('/menu', authMiddleware, messController.getMenu);

// Student routes
router.post('/feedback', authMiddleware, roleMiddleware(['student']), messController.submitFeedback);

// Caretaker/Admin routes
router.put('/menu', authMiddleware, roleMiddleware(['caretaker', 'admin']), messController.updateMenu);
router.get('/analytics', authMiddleware, roleMiddleware(['caretaker', 'admin']), messController.getAnalytics);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getHostelAnalytics } = require('../controllers/analyticsController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

router.use(authMiddleware);
router.get('/:id', roleMiddleware(['admin', 'caretaker']), getHostelAnalytics);

module.exports = router;

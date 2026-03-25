const express = require('express');
const router = express.Router();
const {
    createAnnouncement,
    getAnnouncements,
    deleteAnnouncement
} = require('../controllers/announcementController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.use(authMiddleware);

router.get('/', getAnnouncements);
router.post('/', roleMiddleware(['admin', 'caretaker']), upload.array('images', 3), createAnnouncement);
router.delete('/:id', roleMiddleware(['admin']), deleteAnnouncement);

module.exports = router;

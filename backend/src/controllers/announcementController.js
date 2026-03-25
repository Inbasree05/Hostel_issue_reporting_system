const Announcement = require('../models/Announcement');
const User = require('../models/User');
const NotificationService = require('../services/notificationService');

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Private/Admin/Caretaker
exports.createAnnouncement = async (req, res) => {
    try {
        const { title, content, hostelId, category, expiresAt } = req.body;

        let imageUrls = [];
        if (req.files && req.files.length > 0) {
            imageUrls = req.files.map(file => file.path);
        }

        const announcement = await Announcement.create({
            title,
            content,
            author: req.user.id,
            hostelId: hostelId || null,
            category: category || 'general',
            images: imageUrls,
            expiresAt
        });

        // Notify students using unified NotificationService
        try {
            await NotificationService.notifyAnnouncement(
                announcement._id,
                req.user.id,
                hostelId,
                title
            );
            console.log('Announcement notifications sent successfully');
        } catch (notifError) {
            console.error('Failed to send announcement notifications:', notifError);
        }

        res.status(201).json({
            success: true,
            announcement
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get announcements (Filtered by hostel)
// @route   GET /api/announcements
// @access  Private
exports.getAnnouncements = async (req, res) => {
    try {
        const { hostelId } = req.query;

        // Find announcements for this specific hostel OR all hostels (null hostelId)
        const query = {
            isActive: true,
            $or: [
                { hostelId: hostelId },
                { hostelId: null }
            ]
        };

        const announcements = await Announcement.find(query)
            .sort({ createdAt: -1 })
            .populate('author', 'name role');

        res.status(200).json({
            success: true,
            count: announcements.length,
            announcements
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private/Admin
exports.deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id);
        if (!announcement) {
            return res.status(404).json({ message: 'Announcement not found' });
        }

        await announcement.remove();
        res.status(200).json({ success: true, message: 'Announcement removed' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

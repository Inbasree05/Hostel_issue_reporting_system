const MessMenu = require('../models/MessMenu');
const MessFeedback = require('../models/MessFeedback');
const User = require('../models/User');

// Get Hostel Mess Menu
exports.getMenu = async (req, res) => {
    try {
        let hostelId = req.query.hostelId;

        if (!hostelId) {
            const user = await User.findById(req.userId);
            hostelId = user.hostelId;
        }

        if (!hostelId) {
            return res.status(400).json({ message: 'Hostel ID is required' });
        }

        let menu = await MessMenu.findOne({ hostelId });
        if (!menu) {
            // Create an empty menu if none exists
            menu = new MessMenu({ hostelId, weekMenu: {} });
        }

        res.json({ menu });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update Mess Menu (Caretaker/Admin)
exports.updateMenu = async (req, res) => {
    try {
        const { hostelId, weekMenu } = req.body;

        if (!hostelId) {
            return res.status(400).json({ message: 'Hostel ID is required for update' });
        }

        let menu = await MessMenu.findOne({ hostelId });
        if (menu) {
            menu.weekMenu = weekMenu;
            menu.lastUpdatedBy = req.userId;
            menu.updatedAt = Date.now();
        } else {
            menu = new MessMenu({
                hostelId,
                weekMenu,
                lastUpdatedBy: req.userId
            });
        }

        await menu.save();
        res.json({ message: 'Mess menu updated successfully', menu });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Submit Mess Feedback (Student)
exports.submitFeedback = async (req, res) => {
    try {
        const { rating, comment, mealType } = req.body;
        const user = await User.findById(req.userId);

        if (!user.hostelId) {
            return res.status(400).json({ message: 'Student not assigned to any hostel' });
        }

        const feedback = new MessFeedback({
            studentId: req.userId,
            hostelId: user.hostelId,
            rating,
            comment,
            mealType,
            date: new Date()
        });

        await feedback.save();
        res.status(201).json({ message: 'Feedback submitted successfully', feedback });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Feedback Analytics (Caretaker/Admin)
exports.getAnalytics = async (req, res) => {
    try {
        let { hostelId, days = 7 } = req.query;

        if (req.userRole === 'caretaker') {
            const caretaker = await User.findById(req.userId);
            hostelId = caretaker.hostelId;
        }

        if (!hostelId) {
            return res.status(400).json({ message: 'Hostel ID is required' });
        }

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

        const feedbacks = await MessFeedback.find({
            hostelId,
            createdAt: { $gte: startDate }
        }).sort({ createdAt: -1 });

        // Aggregate stats
        const stats = {
            averageRating: feedbacks.reduce((acc, f) => acc + f.rating, 0) / (feedbacks.length || 1),
            totalFeedbacks: feedbacks.length,
            mealStats: {
                breakfast: feedbacks.filter(f => f.mealType === 'breakfast').length,
                lunch: feedbacks.filter(f => f.mealType === 'lunch').length,
                snacks: feedbacks.filter(f => f.mealType === 'snacks').length,
                dinner: feedbacks.filter(f => f.mealType === 'dinner').length
            }
        };

        res.json({ stats, feedbacks });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

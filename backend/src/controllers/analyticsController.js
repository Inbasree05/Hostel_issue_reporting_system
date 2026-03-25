const Issue = require('../models/Issue');
const Hostel = require('../models/Hostel');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Get dashboard analytics
// @route   GET /api/hostels/:id/analytics
// @access  Private/Admin
exports.getHostelAnalytics = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Issues by Category
        const categoryStats = await Issue.aggregate([
            { $match: { hostelId: new mongoose.Types.ObjectId(id) } },
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);

        // 2. Monthly Trends (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const trends = await Issue.aggregate([
            {
                $match: {
                    hostelId: new mongoose.Types.ObjectId(id),
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id': 1 } }
        ]);

        // 3. Average Resolution Time (Global for hostel)
        const resolvedIssues = await Issue.find({
            hostelId: id,
            status: 'resolved',
            resolvedAt: { $exists: true }
        });

        let avgResolutionTime = 0;
        if (resolvedIssues.length > 0) {
            const totalTime = resolvedIssues.reduce((acc, issue) => {
                return acc + (new Date(issue.resolvedAt) - new Date(issue.createdAt));
            }, 0);
            avgResolutionTime = totalTime / resolvedIssues.length / (1000 * 60 * 60); // In hours
        }

        // 4. Caretaker Performance Stats
        const caretakerStats = await Issue.aggregate([
            {
                $match: {
                    hostelId: new mongoose.Types.ObjectId(id),
                    status: 'resolved',
                    resolvedBy: { $exists: true }
                }
            },
            {
                $group: {
                    _id: '$resolvedBy',
                    resolvedCount: { $sum: 1 },
                    avgResolutionTime: {
                        $avg: {
                            $divide: [
                                { $subtract: ['$resolvedAt', '$createdAt'] },
                                1000 * 60 * 60 // Convert to hours
                            ]
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'caretaker'
                }
            },
            { $unwind: '$caretaker' },
            {
                $project: {
                    name: '$caretaker.name',
                    resolvedCount: 1,
                    avgResolutionTime: { $round: ['$avgResolutionTime', 1] }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            analytics: {
                categoryStats,
                trends,
                avgResolutionTime: Math.round(avgResolutionTime * 10) / 10,
                caretakerStats
            }
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

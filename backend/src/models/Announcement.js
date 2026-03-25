const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide announcement title']
    },
    content: {
        type: String,
        required: [true, 'Please provide announcement content']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    hostelId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hostel',
        // Optional: If null, it's for all hostels
    },
    images: [String],
    category: {
        type: String,
        enum: ['urgent', 'general', 'event', 'maintenance'],
        default: 'general'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    expiresAt: {
        type: Date
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Announcement', announcementSchema);

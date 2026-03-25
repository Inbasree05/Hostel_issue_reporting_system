const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        type: {
            type: String,
            enum: ['ISSUE_REPORTED', 'STATUS_CHANGED', 'NEW_COMMENT', 'ISSUE_ASSIGNED', 'ANNOUNCEMENT', 'REQUEST_SUBMITTED', 'REQUEST_STATUS_CHANGED'],
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        message: {
            type: String,
            required: true,
        },
        issueId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Issue',
        },
        requestId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Request',
        },
        hostelId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Hostel',
        },
        isRead: {
            type: Boolean,
            default: false,
        },
        priority: {
            type: String,
            enum: ['low', 'medium', 'high', 'urgent'],
            default: 'medium',
        },
        actionUrl: {
            type: String, // URL to redirect when clicked
        },
    },
    { timestamps: true }
);

// Index for efficient queries
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, type: 1 });

module.exports = mongoose.model('Notification', notificationSchema);

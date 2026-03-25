const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    hostelId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hostel',
        required: true
    },
    type: {
        type: String,
        enum: ['leave', 'room-change'],
        required: true
    },
    // Leave specific fields
    fromDate: Date,
    toDate: Date,
    reason: String,
    // Room change specific fields
    preferredRoom: String,
    currentRoom: String,

    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    caretakerRemark: String,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Request', RequestSchema);

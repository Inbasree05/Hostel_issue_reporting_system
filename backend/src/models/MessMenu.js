const mongoose = require('mongoose');

const MessMenuSchema = new mongoose.Schema({
    hostelId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hostel',
        required: true,
        unique: true
    },
    // weekMenu structure: { Monday: { breakfast: "...", lunch: "...", ... }, Tuesday: { ... } }
    weekMenu: {
        type: Map,
        of: {
            breakfast: String,
            lunch: String,
            snacks: String,
            dinner: String
        },
        default: {}
    },
    lastUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('MessMenu', MessMenuSchema);

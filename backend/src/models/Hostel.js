const mongoose = require('mongoose');

const hostelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    city: String,
    state: String,
    pincode: String,
    caretakerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    totalRooms: {
      type: Number,
      default: 0,
    },
    occupiedRooms: {
      type: Number,
      default: 0,
    },
    contactNumber: String,
    email: String,
    amenities: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hostel', hostelSchema);

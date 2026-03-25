const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: [true, 'Please provide room number'],
    unique: true
  },
  hostelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hostel',
    required: true
  },
  capacity: {
    type: Number,
    required: true,
    default: 3
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['available', 'full', 'maintenance'],
    default: 'available'
  }
}, {
  timestamps: true
});

// Update status based on students count
roomSchema.pre('save', function (next) {
  if (this.students.length >= this.capacity) {
    this.status = 'full';
  } else if (this.status !== 'maintenance') {
    this.status = 'available';
  }
  next();
});

module.exports = mongoose.model('Room', roomSchema);

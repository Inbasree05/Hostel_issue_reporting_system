const Hostel = require('../models/Hostel');
const User = require('../models/User');

// Create hostel (Admin only)
exports.createHostel = async (req, res) => {
  try {
    const { name, address, city, state, pincode, totalRooms, contactNumber, email, amenities } =
      req.body;

    if (!name || !address) {
      return res.status(400).json({ message: 'Please provide name and address' });
    }

    const hostel = new Hostel({
      name,
      address,
      city,
      state,
      pincode,
      totalRooms: totalRooms || 0,
      contactNumber,
      email,
      amenities: amenities || [],
    });

    await hostel.save();

    res.status(201).json({
      message: 'Hostel created successfully',
      hostel,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating hostel', error: error.message });
  }
};

// Get all hostels
exports.getAllHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find()
      .populate('caretakerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ hostels });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching hostels', error: error.message });
  }
};

// Get hostel by ID
exports.getHostel = async (req, res) => {
  try {
    const { id } = req.params;

    const hostel = await Hostel.findById(id).populate('caretakerId', 'name email phone');

    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    res.status(200).json({ hostel });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching hostel', error: error.message });
  }
};

// Update hostel (Admin only)
exports.updateHostel = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, city, state, pincode, totalRooms, caretakerId, contactNumber, email, amenities } =
      req.body;

    const hostel = await Hostel.findById(id);
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    if (name) hostel.name = name;
    if (address) hostel.address = address;
    if (city) hostel.city = city;
    if (state) hostel.state = state;
    if (pincode) hostel.pincode = pincode;
    if (totalRooms) hostel.totalRooms = totalRooms;
    if (caretakerId) hostel.caretakerId = caretakerId;
    if (contactNumber) hostel.contactNumber = contactNumber;
    if (email) hostel.email = email;
    if (amenities) hostel.amenities = amenities;

    await hostel.save();

    res.status(200).json({
      message: 'Hostel updated successfully',
      hostel,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating hostel', error: error.message });
  }
};

// Assign caretaker to hostel (Admin only)
exports.assignCaretaker = async (req, res) => {
  try {
    const { hostelId, caretakerId } = req.body;

    if (!hostelId || !caretakerId) {
      return res.status(400).json({ message: 'Please provide hostelId and caretakerId' });
    }

    const hostel = await Hostel.findById(hostelId);
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    const caretaker = await User.findById(caretakerId);
    if (!caretaker || caretaker.role !== 'caretaker') {
      return res.status(404).json({ message: 'Caretaker not found' });
    }

    hostel.caretakerId = caretakerId;
    caretaker.hostelId = hostelId;

    await hostel.save();
    await caretaker.save();

    res.status(200).json({
      message: 'Caretaker assigned successfully',
      hostel,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error assigning caretaker', error: error.message });
  }
};

// Delete hostel (Admin only)
exports.deleteHostel = async (req, res) => {
  try {
    const { id } = req.params;

    const hostel = await Hostel.findByIdAndDelete(id);
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    res.status(200).json({ message: 'Hostel deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting hostel', error: error.message });
  }
};

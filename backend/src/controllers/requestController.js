const Request = require('../models/Request');
const User = require('../models/User');
const NotificationService = require('../services/notificationService');

// Create Request (Student)
exports.createRequest = async (req, res) => {
    try {
        const { type, fromDate, toDate, reason, preferredRoom } = req.body;

        // Get student's hostelId
        const student = await User.findById(req.userId);
        if (!student || !student.hostelId) {
            return res.status(400).json({ message: 'Student is not assigned to any hostel' });
        }

        const newRequest = new Request({
            studentId: req.userId,
            hostelId: student.hostelId,
            type,
            fromDate,
            toDate,
            reason,
            preferredRoom,
            currentRoom: student.roomNumber
        });

        await newRequest.save();

        // Notify caretakers about the new request
        try {
            await NotificationService.notifyRequestSubmitted(
                newRequest._id,
                req.userId,
                student.hostelId,
                type
            );
        } catch (notifError) {
            console.error('Failed to send request submission notification:', notifError);
        }

        res.status(201).json({
            message: `${type.charAt(0).toUpperCase() + type.slice(1)} request submitted successfully`,
            request: newRequest
        });
    } catch (error) {
        console.error('Error creating request:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Student Requests (Student)
exports.getStudentRequests = async (req, res) => {
    try {
        const requests = await Request.find({ studentId: req.userId })
            .sort({ createdAt: -1 });
        res.json({ requests });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get Hostel Requests (Caretaker/Admin)
exports.getHostelRequests = async (req, res) => {
    try {
        const { hostelId } = req.query;
        const filter = {};

        if (req.userRole === 'caretaker') {
            const caretaker = await User.findById(req.userId);
            filter.hostelId = caretaker.hostelId;
        } else if (hostelId) {
            filter.hostelId = hostelId;
        }

        const requests = await Request.find(filter)
            .populate('studentId', 'name roomNumber rollNumber phone email')
            .sort({ createdAt: -1 });

        res.json({ requests });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update Request Status (Caretaker/Admin)
exports.updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, remark } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const request = await Request.findById(id);
        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        request.status = status;
        request.caretakerRemark = remark;
        request.updatedAt = Date.now();

        await request.save();

        // Notify student about status update
        try {
            await NotificationService.notifyRequestStatusChanged(
                request._id,
                request.studentId,
                req.userId,
                status,
                request.type
            );
        } catch (notifError) {
            console.error('Failed to send request status notification:', notifError);
        }

        res.json({
            message: `Request ${status} successfully`,
            request
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

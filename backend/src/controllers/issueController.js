const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const User = require('../models/User');
const NotificationService = require('../services/notificationService');
const emailService = require('../utils/emailService');
const STUDENT_POPULATE_FIELDS = 'name email phone roomNumber course department rollNumber year hostelId';

// Create issue (Student)
exports.createIssue = async (req, res) => {
  try {
    const { title, description, category, priority, hostelId } = req.body;

    // Handle image uploads
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      // Use file.path if available (Cloudinary/Disk), otherwise use a placeholder or skip
      imageUrls = req.files.map(file => file.path || file.secure_url || '');
      // Filter out empty strings if no path was found
      imageUrls = imageUrls.filter(url => url !== '');
    }

    if (!title || !description || !category || !hostelId) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const issue = new Issue({
      studentId: req.userId,
      title,
      description,
      category,
      priority: priority || 'medium',
      hostelId,
      images: imageUrls,
    });

    await issue.save();
    await issue.populate('studentId', STUDENT_POPULATE_FIELDS);

    // Send notifications using NotificationService
    try {
      await NotificationService.notifyIssueReported(issue._id, req.userId, hostelId);
      console.log('Issue reported notifications sent successfully');
      
      // Email Notifications (Fire and Forget to prevent UI timeouts)
      const student = issue.studentId;
      const hostel = await mongoose.model('Hostel').findById(hostelId).populate('caretakerId');
      
      const adminEmail = process.env.ADMIN_EMAIL || 'inbasrees.23it@kongu.edu';
      const studentName = student ? student.name : 'Unknown Student';
      const roomNo = student ? student.roomNumber : 'Unknown Room';
      const hostelName = hostel ? hostel.name : 'Unknown Hostel';
      const caretakerName = (hostel && hostel.caretakerId) ? hostel.caretakerId.name : 'Unknown Caretaker';

      // 1. Notify Student
      if (student && student.email) {
        emailService.sendIssueSubmissionEmail(student.email, studentName, issue.title, hostelName).catch(console.error);
      }

      // 2. Notify Caretaker
      if (hostel && hostel.caretakerId && hostel.caretakerId.email) {
        emailService.sendIssueSubmissionEmail(hostel.caretakerId.email, caretakerName, issue.title, hostelName).catch(console.error);
      }

      // 3. Notify Admin with full details
      emailService.sendAdminNewIssueEmail(
        adminEmail, 
        issue.title, 
        issue.description, 
        studentName, 
        roomNo, 
        hostelName, 
        caretakerName
      ).catch(console.error);
      
    } catch (notificationError) {
      console.error('Error sending issue reported notifications:', notificationError);
      // Continue with the response even if notifications fail
    }

    res.status(201).json({
      message: 'Issue reported successfully',
      issue,
    });
  } catch (error) {
    console.error('Error creating issue:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Verify issue (Caretaker)
exports.verifyIssue = async (req, res) => {
  try {
    const issueId = req.params.issueId || req.params.id;

    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    if (issue.status !== 'pending') {
      return res.status(400).json({ message: 'Issue can only be verified if pending' });
    }

    const oldStatus = issue.status;
    issue.status = 'verified';
    issue.verifiedBy = req.userId;
    issue.verifiedAt = new Date();

    await issue.save();
    await issue.populate('studentId', STUDENT_POPULATE_FIELDS);
    await issue.populate('verifiedBy', 'name');

    // Send status change notifications using NotificationService
    try {
      await NotificationService.notifyStatusChanged(issue._id, oldStatus, 'verified', req.userId);
      console.log('Verification notifications sent successfully');
    } catch (notificationError) {
      console.error('Error sending verification notifications:', notificationError);
    }

    res.json({
      message: 'Issue verified successfully',
      issue,
    });
  } catch (error) {
    console.error('Error verifying issue:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Assign issue to department (Caretaker)
exports.assignIssue = async (req, res) => {
  try {
    const issueId = req.params.issueId || req.params.id;
    const { department, assignedTo } = req.body;

    if (!department) {
      return res.status(400).json({ message: 'Department is required' });
    }

    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    // Allow assignment if pending (verify it automatically) or already verified
    if (!['pending', 'verified'].includes(issue.status)) {
      return res.status(400).json({ message: 'Issue must be pending or verified before assignment' });
    }

    const oldStatus = issue.status;
    // If still pending, mark as verified by the one assigning it
    if (issue.status === 'pending') {
      issue.verifiedBy = req.userId;
      issue.verifiedAt = new Date();
    }

    issue.status = 'assigned';
    issue.department = department;
    issue.assignedTo = assignedTo || null;
    issue.assignedAt = new Date();

    await issue.save();
    await issue.populate('studentId', STUDENT_POPULATE_FIELDS);
    await issue.populate('assignedTo', 'name');
    await issue.populate('verifiedBy', 'name');

    // Send status change notifications using NotificationService
    try {
      await NotificationService.notifyStatusChanged(issue._id, oldStatus, 'assigned', req.userId);
      console.log('Status change (assignment) notifications sent successfully');
    } catch (notificationError) {
      console.error('Error sending status change notification:', notificationError);
    }

    // Send assignment notifications using NotificationService (specific to the assignee)
    if (assignedTo) {
      try {
        await NotificationService.notifyIssueAssigned(issue._id, assignedTo, req.userId);
        console.log('Issue assignment notifications sent successfully');
      } catch (notificationError) {
        console.error('Error sending assignment notifications:', notificationError);
      }
    }

    res.json({
      message: 'Issue assigned successfully',
      issue,
    });
  } catch (error) {
    console.error('CRITICAL: Error assigning issue:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update issue status
exports.updateIssueStatus = async (req, res) => {
  try {
    const issueId = req.params.issueId || req.params.id;
    const { status } = req.body;

    if (!['pending', 'verified', 'assigned', 'in-progress', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    const oldStatus = issue.status;

    // Update status and timestamps
    issue.status = status;
    if (status === 'in-progress') {
      issue.assignedAt = new Date();
    } else if (status === 'resolved') {
      issue.resolvedAt = new Date();
      issue.resolvedBy = req.userId;
    }

    await issue.save();
    await issue.populate('studentId', STUDENT_POPULATE_FIELDS);
    await issue.populate('assignedTo', 'name');
    await issue.populate('verifiedBy', 'name');
    await issue.populate('resolvedBy', 'name');

    // Send status change notifications using NotificationService
    try {
      await NotificationService.notifyStatusChanged(issue._id, oldStatus, status, req.userId);
      console.log('Status change notifications sent successfully');
    } catch (notificationError) {
      console.error('Error sending status change notifications:', notificationError);
      // Continue with the response even if notifications fail
    }

    res.json({
      message: 'Issue status updated successfully',
      issue,
    });
  } catch (error) {
    console.error('Error updating issue status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all issues (Admin, Caretaker)
exports.getAllIssues = async (req, res) => {
  try {
    const { status, hostelId, priority } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    // Caretaker can only see issues for their hostel
    if (req.userRole === 'caretaker') {
      const caretaker = await User.findById(req.userId);
      filter.hostelId = caretaker.hostelId;
    } else if (hostelId) {
      filter.hostelId = hostelId;
    }

    const issues = await Issue.find(filter)
      .populate('studentId', STUDENT_POPULATE_FIELDS)
      .populate('assignedTo', 'name email')
      .populate({
        path: 'hostelId',
        select: 'name address caretakerId',
        populate: {
          path: 'caretakerId',
          select: 'name email phone'
        }
      })
      .populate('comments.userId', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json({ issues });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching issues', error: error.message });
  }
};

// Get student's issues
exports.getMyIssues = async (req, res) => {
  try {
    const issues = await Issue.find({ studentId: req.userId })
      .populate('studentId', STUDENT_POPULATE_FIELDS)
      .populate('assignedTo', 'name email')
      .populate('hostelId', 'name address')
      .populate('comments.userId', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json({ issues });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching issues', error: error.message });
  }
};

// Get single issue
exports.getIssue = async (req, res) => {
  try {
    const { id } = req.params;

    const issue = await Issue.findById(id)
      .populate('studentId', STUDENT_POPULATE_FIELDS)
      .populate('assignedTo', 'name email')
      .populate({
        path: 'hostelId',
        select: 'name address caretakerId',
        populate: {
          path: 'caretakerId',
          select: 'name email phone'
        }
      })
      .populate('comments.userId', 'name role');

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    res.status(200).json({ issue });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching issue', error: error.message });
  }
};

// Update issue (Caretaker - assign/update status, Admin - full control)
exports.updateIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assignedTo, notes } = req.body;

    const issue = await Issue.findById(id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    // Update allowed fields
    if (status) issue.status = status;
    if (priority) issue.priority = priority;
    if (assignedTo && (req.userRole === 'admin' || req.userRole === 'caretaker')) {
      issue.assignedTo = assignedTo;
      issue.status = 'assigned';
    }

    if (status === 'resolved') {
      issue.resolvedAt = new Date();
    }

    await issue.save();
    await issue.populate('studentId', STUDENT_POPULATE_FIELDS);
    await issue.populate('assignedTo', 'name email');

    res.status(200).json({
      message: 'Issue updated successfully',
      issue,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating issue', error: error.message });
  }
};

// Add comment to issue
exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const issue = await Issue.findById(id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    const comment = {
      userId: req.userId,
      text,
      createdAt: new Date(),
    };

    issue.comments.push(comment);
    await issue.save();

    await issue.populate('comments.userId', 'name email role');

    // Send comment notifications using NotificationService
    try {
      await NotificationService.notifyNewComment(issue._id, req.userId, text);
      console.log('Comment notifications sent successfully');
    } catch (notificationError) {
      console.error('Error sending comment notifications:', notificationError);
      // Continue with the response even if notifications fail
    }

    res.json({
      message: 'Comment added successfully',
      issue,
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get issue history/timeline
exports.getIssueHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const issue = await Issue.findById(id)
      .populate('studentId', STUDENT_POPULATE_FIELDS)
      .populate('verifiedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('comments.userId', 'name email role')
      .populate('resolvedBy', 'name email');

    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    // Create timeline
    const timeline = [];

    // Issue creation
    timeline.push({
      action: 'Issue Reported',
      timestamp: issue.createdAt,
      user: issue.studentId,
      details: `Issue "${issue.title}" reported`
    });

    // Verification
    if (issue.verifiedAt && issue.verifiedBy) {
      timeline.push({
        action: 'Issue Verified',
        timestamp: issue.verifiedAt,
        user: issue.verifiedBy,
        details: 'Issue verified by caretaker'
      });
    }

    // Assignment
    if (issue.assignedAt && issue.department) {
      timeline.push({
        action: 'Department Assigned',
        timestamp: issue.assignedAt,
        user: issue.assignedTo,
        details: `Assigned to ${issue.department} department`
      });
    }

    // Comments
    issue.comments.forEach(comment => {
      timeline.push({
        action: 'Remark Added',
        timestamp: comment.createdAt,
        user: comment.userId,
        details: comment.text
      });
    });

    // Resolution
    if (issue.resolvedAt && issue.resolvedBy) {
      timeline.push({
        action: 'Issue Resolved',
        timestamp: issue.resolvedAt,
        user: issue.resolvedBy,
        details: 'Issue marked as resolved'
      });
    }

    // Sort by timestamp
    timeline.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    res.json({
      issue,
      timeline
    });
  } catch (error) {
    console.error('Error getting issue history:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete issue (Admin only)
exports.deleteIssue = async (req, res) => {
  try {
    const { id } = req.params;

    const issue = await Issue.findByIdAndDelete(id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    res.status(200).json({ message: 'Issue deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting issue', error: error.message });
  }
};

// @desc    Schedule issue maintenance
// @route   PUT /api/issues/:id/schedule
// @access  Private/Admin/Caretaker
exports.scheduleIssue = async (req, res) => {
  try {
    const { scheduledDate } = req.body;
    const { id } = req.params;

    const issue = await Issue.findById(id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    issue.scheduledDate = scheduledDate;
    issue.status = 'assigned';
    await issue.save();

    // Notify student using unified NotificationService
    try {
      await NotificationService.createNotification({
        recipient: issue.studentId || issue.reportedBy,
        sender: req.userId,
        type: 'STATUS_CHANGED',
        title: 'Maintenance Scheduled',
        message: `Maintenance for your issue "${issue.title}" has been scheduled for ${new Date(scheduledDate).toLocaleDateString()}.`,
        actionUrl: `/issues`,
        issueId: issue._id,
        priority: 'medium'
      });
      console.log('Maintenance scheduling notification sent successfully');
    } catch (notifError) {
      console.error('Failed to send maintenance notification:', notifError);
    }

    res.status(200).json({
      success: true,
      issue
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

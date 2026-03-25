// Centralized data management for the hostel management system
import { issueService, userService, hostelService, roomService } from './api';

// Global state
let globalIssues = [];
let globalUsers = [];
let globalHostels = [];

// Event listeners for data changes
const dataListeners = [];

// Subscribe to data changes
export const subscribeToDataChanges = (listener) => {
  dataListeners.push(listener);
  return () => {
    const index = dataListeners.indexOf(listener);
    if (index > -1) {
      dataListeners.splice(index, 1);
    }
  };
};

// Notify all listeners of data changes
const notifyDataChange = (type, data) => {
  console.log(`dataManager: Notifying ${type} with data:`, data);
  dataListeners.forEach(listener => {
    if (listener[type]) {
      listener[type](data);
    }
  });
};

// Get current data
export const getGlobalIssues = () => {
  console.log('dataManager: getGlobalIssues called, returning:', globalIssues);
  return [...globalIssues];
};

export const getGlobalUsers = () => [...globalUsers];
export const getGlobalHostels = () => [...globalHostels];

// Add new issue
export const addGlobalIssue = async (issueData) => {
  try {
    // Try to create via API
    const response = await issueService.createIssue(issueData);
    // Standardize issue object extraction from response
    const newIssue = response.data.issue || response.data.data || response.data;

    globalIssues = [...globalIssues, newIssue];
    console.log('dataManager: Added new issue via API:', newIssue);
    notifyDataChange('onIssuesChange', globalIssues);

    return newIssue;
  } catch (error) {
    console.error('dataManager: API call failed:', error);
    throw error; // Don't use fallback for new issues if DB is required
  }
};

// Update issue
export const updateGlobalIssue = (issueId, updates) => {
  globalIssues = globalIssues.map(issue =>
    issue._id === issueId ? { ...issue, ...updates, updatedAt: new Date() } : issue
  );
  console.log('dataManager: Updated issue, total issues:', globalIssues);
  notifyDataChange('onIssuesChange', globalIssues);
};

// Get issues based on user role and hostel
export const getFilteredIssues = (userRole, userId, userHostelId) => {
  console.log('dataManager: getFilteredIssues called with:', { userRole, userId, userHostelId });

  let filteredIssues = [...globalIssues];

  if (userRole === 'student') {
    // Students see only their own issues
    filteredIssues = filteredIssues.filter(issue => {
      const reportedById = typeof issue.reportedBy === 'object' ? issue.reportedBy?._id : issue.reportedBy;
      const studentId = typeof issue.studentId === 'object' ? issue.studentId?._id : issue.studentId;

      const match = String(reportedById) === String(userId) || String(studentId) === String(userId);
      return match;
    });
    console.log('dataManager: Filtered issues for student:', filteredIssues.length);
  } else if (userRole === 'caretaker') {
    // Caretakers see only issues for their hostel
    filteredIssues = filteredIssues.filter(issue => {
      const hostelId = typeof issue.hostelId === 'object' ? issue.hostelId?._id : issue.hostelId;
      return String(hostelId) === String(userHostelId);
    });
    console.log('dataManager: Filtered issues for caretaker:', filteredIssues.length);
  }

  return filteredIssues;
};

// Get students for a hostel
export const getStudentsForHostel = async (hostelId) => {
  try {
    const response = await userService.getStudents(hostelId);
    return response.data.students || [];
  } catch (error) {
    console.error('dataManager: Error getting students:', error);
    return [];
  }
};

// Get hostel by ID
export const getHostelById = async (hostelId) => {
  try {
    const response = await hostelService.getHostel(hostelId);
    return response.data.hostel;
  } catch (error) {
    console.error('dataManager: Error getting hostel:', error);
    return null;
  }
};

// Get user by ID
export const getUserById = async (userId) => {
  try {
    const response = await userService.getUserById(userId);
    return response.data.user;
  } catch (error) {
    console.error('dataManager: Error getting user:', error);
    return null;
  }
};

// API wrapper functions for IssueTracker
export const fetchIssues = async (userRole, userId, userHostelId) => {
  try {
    let response;
    if (userRole === 'student') {
      response = await issueService.getMyIssues();
    } else {
      response = await issueService.getAllIssues({ hostelId: userHostelId });
    }

    const apiIssues = response.data.issues || [];
    console.log('dataManager: fetchIssues API returned:', apiIssues.length);

    globalIssues = apiIssues;
    notifyDataChange('onIssuesChange', globalIssues);

    console.log('dataManager: fetchIssues total issues:', globalIssues.length);
    return getFilteredIssues(userRole, userId, userHostelId);
  } catch (err) {
    console.error('Error fetching issues:', err);
    return [];
  }
};

// API wrapper functions for comments
export const addComment = async (issueId, comment) => {
  try {
    await issueService.addComment(issueId, comment);

    // Refresh issue data would be better, but for now update local state
    const issue = globalIssues.find(i => i._id === issueId);
    if (issue) {
      updateGlobalIssue(issueId, {
        comments: [
          ...(issue.comments || []),
          {
            userId: { _id: 'me', name: 'You' },
            text: comment,
            createdAt: new Date()
          }
        ]
      });
    }

    return true;
  } catch (err) {
    console.error('Error adding comment:', err);
    return false;
  }
};

// API wrapper functions for status updates
export const updateIssueStatus = async (issueId, newStatus) => {
  try {
    await issueService.updateIssueStatus(issueId, newStatus);

    // Update the issue in global state
    updateGlobalIssue(issueId, { status: newStatus });

    return true;
  } catch (err) {
    console.error('Error updating issue status:', err);
    return false;
  }
};

// Initialize empty
export const initializeData = () => {
  console.log('dataManager: initializeData called');
  globalIssues = [];
  globalUsers = [];
  globalHostels = [];
  notifyDataChange('onDataReset', { issues: [], users: [], hostels: [] });
};

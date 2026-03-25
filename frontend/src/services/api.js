// API service functions
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only logout on 401 if we have a valid token and it's an actual auth error
    if (error.response?.status === 401) {
      const token = localStorage.getItem('token');

      // Don't logout if no token exists
      if (!token) {
        return Promise.reject(error);
      }

      // For demo tokens, be more lenient - only logout on explicit auth errors
      if (token.startsWith('demo-token-')) {
        if (error.response?.data?.message?.includes('Unauthorized') ||
          error.response?.data?.message?.includes('Token') ||
          error.response?.data?.message?.includes('auth')) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
      } else {
        // For real tokens, logout on any 401
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
};

// Issue services
export const issueService = {
  createIssue: (issueData) => api.post('/issues', issueData),
  getAllIssues: (params) => api.get('/issues', { params }),
  getMyIssues: () => api.get('/issues/my-issues'),
  getIssue: (id) => api.get(`/issues/${id}`),
  getIssueHistory: (id) => api.get(`/issues/${id}/history`),
  updateIssue: (id, data) => api.put(`/issues/${id}`, data),
  verifyIssue: (id) => api.put(`/issues/${id}/verify`),
  assignIssue: (id, data) => api.put(`/issues/${id}/assign`, data),
  updateIssueStatus: (id, status) => api.put(`/issues/${id}/status`, { status }),
  scheduleIssue: (id, data) => api.put(`/issues/${id}/schedule`, data),
  addComment: (id, comment) => api.post(`/issues/${id}/comment`, { text: comment }),
  deleteIssue: (id) => api.delete(`/issues/${id}`),
};

// User services
export const userService = {
  getAllUsers: () => api.get('/users'),
  getUserById: (id) => api.get(`/users/${id}`),
  createUser: (userData) => api.post('/users', userData),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getStudents: (hostelId) => api.get('/users/students', { params: { hostelId } }),
  getCurrentUser: () => api.get('/auth/me'),
};

// Hostel services
export const hostelService = {
  getAllHostels: () => api.get('/hostels'),
  getHostel: (id) => api.get(`/hostels/${id}`),
  createHostel: (hostelData) => api.post('/hostels', hostelData),
  updateHostel: (id, hostelData) => api.put(`/hostels/${id}`, hostelData),
  deleteHostel: (id) => api.delete(`/hostels/${id}`),
  getHostelStats: (id) => api.get(`/hostels/${id}/stats`),
};

// Room services
export const roomService = {
  getRoomsByHostel: (hostelId) => api.get(`/rooms/hostel/${hostelId}`),
  getAvailableRooms: (hostelId) => api.get(`/rooms/available/${hostelId}`),
  getRoom: (id) => api.get(`/rooms/${id}`),
  createRoom: (roomData) => api.post('/rooms', roomData),
  updateRoom: (id, roomData) => api.put(`/rooms/${id}`, roomData),
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
  addStudentToRoom: (data) => api.post('/rooms/add-student', data),
  removeStudentFromRoom: (data) => api.post('/rooms/remove-student', data),
};

// Announcement services
export const announcementService = {
  getAnnouncements: (hostelId) => api.get('/announcements', { params: { hostelId } }),
  createAnnouncement: (formData) => api.post('/announcements', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteAnnouncement: (id) => api.delete(`/announcements/${id}`),
};

// Analytics services
export const analyticsService = {
  getStats: (hostelId) => api.get(`/analytics/${hostelId}`),
};

// Leave & Room Change services
export const requestService = {
  createRequest: (data) => api.post('/requests', data),
  getMyRequests: () => api.get('/requests/my'),
  getHostelRequests: (params) => api.get('/requests/hostel', { params }),
  updateRequestStatus: (id, data) => api.put(`/requests/${id}/status`, data),
};

// Mess Management services
export const messService = {
  getMenu: (hostelId) => api.get('/mess/menu', { params: { hostelId } }),
  updateMenu: (data) => api.put('/mess/menu', data),
  submitFeedback: (data) => api.post('/mess/feedback', data),
  getAnalytics: (params) => api.get('/mess/analytics', { params }),
};

export default api;

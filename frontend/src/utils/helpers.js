// Utility functions for frontend

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Validate password strength
 */
export const validatePassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Format date to readable string
 */
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Get status badge color
 */
export const getStatusColor = (status) => {
  const colors = {
    pending: '#ffeaa7',
    assigned: '#74b9ff',
    'in-progress': '#74b9ff',
    resolved: '#55efc4',
  };
  return colors[status] || '#dfe6e9';
};

/**
 * Get priority color
 */
export const getPriorityColor = (priority) => {
  const colors = {
    low: '#55efc4',
    medium: '#ffeaa7',
    high: '#ff7675',
  };
  return colors[priority] || '#dfe6e9';
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text, length) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

/**
 * Get initials from name
 */
export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Check if user has permission
 */
export const hasPermission = (userRole, requiredRoles) => {
  return requiredRoles.includes(userRole);
};

/**
 * Get role badge color
 */
export const getRoleColor = (role) => {
  const colors = {
    admin: '#667eea',
    caretaker: '#6c5ce7',
    student: '#74b9ff',
  };
  return colors[role] || '#95a5a6';
};

import React, { useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { initializeData } from './services/dataManager';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingScreen from './components/LoadingScreen';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ReportIssue from './pages/ReportIssue';
import IssueTracker from './pages/IssueTracker';
import AdminManagement from './pages/AdminManagement';
import CaretakerDashboard from './pages/CaretakerDashboardEnhanced';
import RoomAllocation from './pages/RoomAllocation';
import Announcements from './pages/Announcements';
import MaintenanceCalendar from './pages/MaintenanceCalendar';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import Notifications from './pages/Notifications';
import Requests from './pages/Requests';
import MessManagement from './pages/MessManagement';
import './App.css';

const ROLE_HOME = {
  admin: '/admin-management',
  caretaker: '/caretaker',
  student: '/student',
};

function RoleBasedRedirect() {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <LoadingScreen />;
  return <Navigate to={ROLE_HOME[user?.role] || '/'} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin', 'caretaker', 'student']}>
            <RoleBasedRedirect />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-management"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/caretaker"
        element={
          <ProtectedRoute allowedRoles={['caretaker']}>
            <CaretakerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/report-issue"
        element={
          <ProtectedRoute allowedRoles={['student', 'caretaker', 'admin']}>
            <ReportIssue />
          </ProtectedRoute>
        }
      />
      <Route
        path="/issues"
        element={
          <ProtectedRoute allowedRoles={['student', 'caretaker', 'admin']}>
            <IssueTracker />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rooms"
        element={
          <ProtectedRoute allowedRoles={['caretaker', 'admin']}>
            <RoomAllocation />
          </ProtectedRoute>
        }
      />
      <Route
        path="/announcements"
        element={
          <ProtectedRoute>
            <Announcements />
          </ProtectedRoute>
        }
      />
      <Route
        path="/maintenance"
        element={
          <ProtectedRoute allowedRoles={['caretaker', 'admin']}>
            <MaintenanceCalendar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute allowedRoles={['caretaker', 'admin']}>
            <AnalyticsDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/requests"
        element={
          <ProtectedRoute>
            <Requests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mess"
        element={
          <ProtectedRoute>
            <MessManagement />
          </ProtectedRoute>
        }
      />
      <Route path="/admin" element={<Navigate to="/admin-management" replace />} />
      <Route path="/caretaker-dashboard" element={<Navigate to="/caretaker" replace />} />
      <Route path="/student-dashboard" element={<Navigate to="/student" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  useEffect(() => {
    console.log('App: Initializing data manager...');
    try {
      initializeData();
      console.log('App: Data manager initialized successfully');
    } catch (error) {
      console.error('App: Error initializing data manager:', error);
    }
  }, []);

  return (
    <AuthProvider>
      <NotificationProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AppRoutes />
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;

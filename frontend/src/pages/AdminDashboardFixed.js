import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api, { userService, hostelService, issueService } from '../services/api';
import NotificationBell from '../components/NotificationBell';

// Inline demo data to avoid import issues
const demoUsers = [
  {
    _id: 'admin1',
    name: 'Admin Inba',
    email: 'inbasrees.23it@kongu.edu',
    password: '123456',
    role: 'admin',
    isActive: true
  },
  {
    _id: 'student1',
    name: 'John Student',
    email: 'john.student@kongu.edu',
    password: '123456',
    role: 'student',
    hostelId: 'hostel1',
    roomNumber: 'A-101',
    isActive: true
  }
  , { _id: 'student2', name: 'Sarah Student', email: 'sarah@kongu.edu', role: 'student', isActive: true, hostelId: 'hostel2', roomNumber: 'B201', phone: '9876543211' }
];

const demoHostels = [
  { _id: 'hostel1', name: 'Kongu Men\'s Hostel', address: 'Erode, Tamil Nadu', caretakerId: 'caretaker1' },
  { _id: 'hostel2', name: 'Kongu Women\'s Hostel', address: 'Erode, Tamil Nadu', caretakerId: 'caretaker2' }
];

const demoIssues = [
  { _id: 'issue1', title: 'Water leak in bathroom', description: 'Water leaking from bathroom tap', status: 'pending', priority: 'high', studentId: 'student1', hostelId: 'hostel1', createdAt: new Date() },
  { _id: 'issue2', title: 'AC not working', description: 'AC unit not cooling properly', status: 'resolved', priority: 'medium', studentId: 'student2', hostelId: 'hostel2', createdAt: new Date() }
];

const AdminDashboardFixed = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState(demoUsers);
  const [hostels, setHostels] = useState(demoHostels);
  const [issues, setIssues] = useState(demoIssues);
  const [selectedHostel, setSelectedHostel] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showIssueDetail, setShowIssueDetail] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  // Load data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        console.log('AdminDashboard: Loading real data from API...');

        // Use centralized services
        const usersRes = await userService.getAllUsers();
        if (usersRes.data.users) setUsers(usersRes.data.users);

        const hostelsRes = await hostelService.getAllHostels();
        if (hostelsRes.data.hostels) setHostels(hostelsRes.data.hostels);

        const issuesRes = await issueService.getAllIssues();
        if (issuesRes.data.issues) setIssues(issuesRes.data.issues);

      } catch (error) {
        console.error('AdminDashboard: API error:', error);
        // Fallback to empty arrays instead of demo data to avoid confusion
        setUsers([]);
        setHostels([]);
        setIssues([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token]);

  // Get overview stats
  const getOverviewStats = () => {
    // Ensure users and issues are always arrays
    const usersArray = Array.isArray(users) ? users : [];
    const issuesArray = Array.isArray(issues) ? issues : [];

    const students = usersArray.filter(u => u.role === 'student');
    const caretakers = usersArray.filter(u => u.role === 'caretaker');
    const pendingIssues = issuesArray.filter(i => i.status === 'pending');
    const resolvedIssues = issuesArray.filter(i => i.status === 'resolved');

    return {
      totalStudents: students.length,
      totalCaretakers: caretakers.length,
      totalIssues: issuesArray.length,
      pendingIssues: pendingIssues.length,
      resolvedIssues: resolvedIssues.length
    };
  };

  // Get students for selected hostel
  const getHostelStudents = () => {
    // Ensure users is always an array
    const usersArray = Array.isArray(users) ? users : [];

    if (!selectedHostel) {
      return usersArray.filter(u => u.role === 'student');
    }

    return usersArray.filter(u => {
      if (u.role !== 'student') return false;
      const studentHostelId = typeof u.hostelId === 'object' ? u.hostelId._id : u.hostelId;
      return String(studentHostelId) === String(selectedHostel);
    });
  };

  // Generate reports - Updated
  const generateReports = () => {
    // Ensure arrays
    const hostelsArray = Array.isArray(hostels) ? hostels : [];
    const usersArray = Array.isArray(users) ? users : [];
    const issuesArray = Array.isArray(issues) ? issues : [];

    return hostelsArray.map(hostel => {
      const hostelStudents = usersArray.filter(u => {
        if (u.role !== 'student') return false;
        const studentHostelId = typeof u.hostelId === 'object' ? u.hostelId._id : u.hostelId;
        return String(studentHostelId) === String(hostel._id);
      });

      const hostelIssues = issuesArray.filter(i => {
        const issueHostelId = typeof i.hostelId === 'object' ? i.hostelId._id : i.hostelId;
        return String(issueHostelId) === String(hostel._id);
      });

      const resolved = hostelIssues.filter(i => i.status === 'resolved');
      const pending = hostelIssues.filter(i => i.status === 'pending');

      return {
        hostelId: hostel._id,
        hostelName: hostel.name,
        totalStudents: hostelStudents.length,
        totalIssues: hostelIssues.length,
        resolvedIssues: resolved.length,
        pendingIssues: pending.length,
        averageIssues: hostelStudents.length > 0 ? (hostelIssues.length / hostelStudents.length).toFixed(1) : 0,
        issues: hostelIssues // Add issues to report for details view
      };
    });
  };

  // Handle delete user
  const handleDeleteUser = async (userId) => {
    try {
      console.log('AdminDashboard: Deleting user:', userId);

      const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        console.log('AdminDashboard: User deleted successfully from database');
        const usersArray = Array.isArray(users) ? users : demoUsers;
        setUsers(usersArray.filter(u => u._id !== userId));
        alert('User removed successfully!');
      } else {
        throw new Error('API delete failed');
      }
    } catch (error) {
      console.log('AdminDashboard: API delete failed, updating demo data');

      const usersArray = Array.isArray(users) ? users : demoUsers;
      const updatedUsers = usersArray.filter(u => u._id !== userId);
      setUsers(updatedUsers);

      if (typeof window !== 'undefined' && window.updateDemoUsers) {
        window.updateDemoUsers(updatedUsers);
      }

      alert('User removed from demo data only (API failed)');
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Refresh data
  const refreshData = () => {
    window.location.reload();
  };

  const stats = getOverviewStats();
  const hostelStudents = getHostelStudents();
  const reports = generateReports();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <h2>Loading Admin Dashboard...</h2>
          <p>Please wait while we load your data.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      }}>
        {/* Header */}
        <header style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 2rem',
            maxWidth: '1400px',
            margin: '0 auto'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '1.2rem'
              }}>
                H
              </div>
              <h1 style={{
                margin: 0,
                color: '#2c3e50',
                fontSize: '1.5rem',
                fontWeight: '600'
              }}>
                HostelHub Admin
              </h1>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                onClick={refreshData}
                style={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white',
                  border: 'none',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  transition: 'all 0.3s ease'
                }}
              >
                🔄 Refresh
              </button>

              {/* Notification Bell */}
              <div style={{ 
                background: 'rgba(255, 255, 255, 0.9)',
                borderRadius: '50%',
                padding: '4px'
              }}>
                <NotificationBell />
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.5rem 1rem',
                background: 'rgba(255, 255, 255, 0.9)',
                borderRadius: '10px'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #f093fb, #f5576c)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold'
                }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontWeight: '600', color: '#2c3e50' }}>{user?.name}</span>
              </div>

              <button
                onClick={handleLogout}
                style={{
                  background: 'linear-gradient(135deg, #f093fb, #f5576c)',
                  color: 'white',
                  border: 'none',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '500'
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          padding: '0 2rem',
          borderBottom: '1px solid rgba(102, 126, 234, 0.2)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            maxWidth: '1400px',
            margin: '0 auto'
          }}>
            {['overview', 'students', 'manage', 'reports'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '1rem 1.5rem',
                  border: 'none',
                  background: activeTab === tab
                    ? 'linear-gradient(135deg, #667eea, #764ba2)'
                    : 'transparent',
                  color: activeTab === tab ? 'white' : '#7f8c8d',
                  borderRadius: activeTab === tab ? '10px 10px 0 0' : '10px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: activeTab === tab ? '600' : '500',
                  transition: 'all 0.3s ease',
                  textTransform: 'capitalize'
                }}
              >
                {tab === 'overview' && '📊'}
                {tab === 'students' && '👥'}
                {tab === 'manage' && '⚙️'}
                {tab === 'reports' && '📈'}
                {' '}{tab}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <main style={{
          padding: '2rem',
          maxWidth: '1400px',
          margin: '0 auto',
          minHeight: 'calc(100vh - 200px)'
        }}>
          <div>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  padding: '2rem',
                  borderRadius: '20px',
                  marginBottom: '2rem',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(102, 126, 234, 0.1)'
                }}>
                  <h2 style={{
                    margin: '0 0 1.5rem 0',
                    color: '#2c3e50',
                    fontSize: '1.8rem',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    📊 System Overview
                  </h2>

                  {/* Stats Cards */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '2rem'
                  }}>
                    {[
                      {
                        title: 'Total Students',
                        value: stats.totalStudents,
                        icon: '👥',
                        gradient: 'linear-gradient(135deg, #667eea, #764ba2)',
                        bgLight: 'rgba(102, 126, 234, 0.1)'
                      },
                      {
                        title: 'Total Caretakers',
                        value: stats.totalCaretakers,
                        icon: '👨‍🔧',
                        gradient: 'linear-gradient(135deg, #f093fb, #f5576c)',
                        bgLight: 'rgba(240, 147, 251, 0.1)'
                      },
                      {
                        title: 'Total Issues',
                        value: stats.totalIssues,
                        icon: '📋',
                        gradient: 'linear-gradient(135deg, #4facfe, #00f2fe)',
                        bgLight: 'rgba(79, 172, 254, 0.1)'
                      },
                      {
                        title: 'Pending Issues',
                        value: stats.pendingIssues,
                        icon: '⏰',
                        gradient: 'linear-gradient(135deg, #fa709a, #fee140)',
                        bgLight: 'rgba(250, 112, 154, 0.1)'
                      }
                    ].map((stat, index) => (
                      <div key={index} style={{
                        background: 'white',
                        padding: '1.5rem',
                        borderRadius: '16px',
                        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
                        border: '1px solid rgba(0, 0, 0, 0.05)',
                        transition: 'all 0.3s ease',
                        position: 'relative',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '4px',
                          background: stat.gradient
                        }} />
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '1rem'
                        }}>
                          <div>
                            <p style={{
                              margin: '0 0 0.5rem 0',
                              color: '#7f8c8d',
                              fontSize: '0.9rem',
                              fontWeight: '500'
                            }}>
                              {stat.title}
                            </p>
                            <p style={{
                              margin: 0,
                              fontSize: '2rem',
                              fontWeight: '700',
                              background: stat.gradient,
                              WebkitBackgroundClip: 'text',
                              WebkitTextFillColor: 'transparent',
                              backgroundClip: 'text'
                            }}>
                              {stat.value}
                            </p>
                          </div>
                          <div style={{
                            width: '50px',
                            height: '50px',
                            background: stat.bgLight,
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.5rem'
                          }}>
                            {stat.icon}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Issues */}
                  <div style={{
                    background: 'white',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                  }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: '#2c3e50' }}>Recent Issues</h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#f8f9fa' }}>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Title</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Student</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Status</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Priority</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const issuesArray = Array.isArray(issues) ? issues : demoIssues;
                            return issuesArray.slice(0, 5).map(issue => {
                              return (
                                <tr key={issue._id}>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <strong
                                      style={{
                                        cursor: 'pointer',
                                        color: '#2c3e50',
                                        textDecoration: 'underline'
                                      }}
                                      onClick={() => {
                                        setSelectedIssue(issue);
                                        setShowIssueDetail(true);
                                      }}
                                    >
                                      {issue.title}
                                    </strong>
                                    <br />
                                    <small style={{ color: '#667781' }}>{(() => {
                                      const hostel = typeof issue.hostelId === 'object' ? issue.hostelId : hostels.find(h => String(h._id) === String(issue.hostelId));
                                      return hostel?.name || 'Unknown';
                                    })()}</small>
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    {typeof issue.studentId === 'object' ? issue.studentId.name :
                                      (users.find(u => String(u._id) === String(issue.studentId))?.name || 'Unknown')}
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <span style={{
                                      background: issue.status === 'resolved' ? '#e8f5e8' : '#fff3cd',
                                      color: issue.status === 'resolved' ? '#2e7d32' : '#856404',
                                      padding: '4px 8px',
                                      borderRadius: '12px',
                                      fontSize: '0.8rem',
                                      fontWeight: '600'
                                    }}>
                                      {issue.status}
                                    </span>
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <span style={{
                                      background: issue.priority === 'high' ? '#ffebee' : issue.priority === 'medium' ? '#fff3e0' : '#e8f5e8',
                                      color: issue.priority === 'high' ? '#c62828' : issue.priority === 'medium' ? '#ef6c00' : '#2e7d32',
                                      padding: '4px 8px',
                                      borderRadius: '12px',
                                      fontSize: '0.8rem',
                                      fontWeight: '600'
                                    }}>
                                      {issue.priority}
                                    </span>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Students Tab */}
            {activeTab === 'students' && (
              <div>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  padding: '2rem',
                  borderRadius: '20px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(102, 126, 234, 0.1)'
                }}>
                  <h2 style={{ marginBottom: '2rem', color: '#2c3e50' }}>Students Management</h2>

                  {/* Hostel Selection */}
                  <div style={{ marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50' }}>
                      Select Hostel:
                    </label>
                    <select
                      value={selectedHostel}
                      onChange={(e) => setSelectedHostel(e.target.value)}
                      style={{
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        minWidth: '300px',
                        background: 'white'
                      }}
                    >
                      <option value="">All Hostels</option>
                      {(() => {
                        const hostelsArray = Array.isArray(hostels) ? hostels : demoHostels;
                        return hostelsArray.map(hostel => (
                          <option key={hostel._id} value={hostel._id}>
                            {hostel.name}
                          </option>
                        ));
                      })()}
                    </select>
                  </div>

                  {/* Students Table */}
                  <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    overflow: 'hidden'
                  }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#f8f9fa' }}>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Name</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Email</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Room Number</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Contact</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Course</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Issues</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(hostelStudents || []).map(student => {
                            const issuesArray = Array.isArray(issues) ? issues : demoIssues;
                            // Debug logging
                            console.log(`Student: ${student.name}, ID: ${student._id}`);
                            console.log('Available issues:', issuesArray.length);

                            // Fix issue filtering - handle both populated and non-populated data
                            const studentIssues = issuesArray.filter(i => {
                              const issueStudentId = typeof i.studentId === 'object' ? i.studentId._id : i.studentId;
                              const issueReportedBy = typeof i.reportedBy === 'object' ? i.reportedBy._id : i.reportedBy;

                              const matchesStudent = String(issueStudentId) === String(student._id) ||
                                String(issueReportedBy) === String(student._id);

                              if (matchesStudent) {
                                console.log(`Found issue for ${student.name}:`, i.title);
                              }

                              return matchesStudent;
                            });

                            console.log(`Student ${student.name} has ${studentIssues.length} issues`);

                            return (
                              <tr key={student._id}>
                                <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                  <div>
                                    <strong>{student.name}</strong>
                                    <br />
                                    <small style={{ color: '#667781' }}>{student.rollNumber}</small>
                                  </div>
                                </td>
                                <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                  {student.email}
                                </td>
                                <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                  <span style={{
                                    background: '#e3f2fd',
                                    color: '#1976d2',
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.8rem'
                                  }}>
                                    {student.roomNumber || 'Not Assigned'}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                  {student.phone || student.guardianPhone || 'Not Provided'}
                                </td>
                                <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                  {student.course || 'Not Specified'}
                                </td>
                                <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                  <span style={{
                                    background: studentIssues.length > 0 ? '#ffebee' : '#e8f5e8',
                                    color: studentIssues.length > 0 ? '#c62828' : '#2e7d32',
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.8rem',
                                    fontWeight: '600'
                                  }}>
                                    {studentIssues.length} Issues
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Manage Tab */}
            {activeTab === 'manage' && (
              <div>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  padding: '2rem',
                  borderRadius: '20px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(102, 126, 234, 0.1)'
                }}>
                  <h2 style={{ marginBottom: '2rem', color: '#2c3e50' }}>Manage Users & Hostels</h2>

                  {/* Hostels Section */}
                  <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>Hostels</h3>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                      gap: '1rem'
                    }}>
                      {(() => {
                        const hostelsArray = Array.isArray(hostels) ? hostels : demoHostels;
                        const usersArray = Array.isArray(users) ? users : demoUsers;
                        return hostelsArray.map(hostel => {
                          const hostelStudents = usersArray.filter(u => {
                            if (u.role !== 'student') return false;
                            const studentHostelId = typeof u.hostelId === 'object' ? u.hostelId._id : u.hostelId;
                            return String(studentHostelId) === String(hostel._id);
                          });
                          const caretaker = hostel.caretakerId;

                          return (
                            <div key={hostel._id} style={{
                              border: '1px solid #e1e8ed',
                              borderRadius: '8px',
                              padding: '1rem',
                              background: '#fafbfc'
                            }}>
                              <h4 style={{ margin: '0 0 0.5rem 0', color: '#2c3e50' }}>{hostel.name}</h4>
                              <p style={{ margin: '0 0 0.5rem 0', color: '#667781', fontSize: '0.9rem' }}>{hostel.address}</p>
                              <p style={{ margin: '0 0 0.5rem 0', color: '#667781', fontSize: '0.9rem' }}>
                                <strong>Students:</strong> {hostelStudents.length}
                              </p>
                              <p style={{ margin: 0, color: '#667781', fontSize: '0.9rem' }}>
                                <strong>Caretaker:</strong> {typeof caretaker === 'object' ? caretaker.name : (users.find(u => String(u._id) === String(caretaker))?.name || 'Not assigned')}
                              </p>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  {/* Users Table */}
                  <div>
                    <h3 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>Users</h3>
                    <div style={{
                      background: 'white',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                      overflow: 'hidden'
                    }}>
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ background: '#f8f9fa' }}>
                              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Name</th>
                              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Email</th>
                              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Role</th>
                              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Hostel</th>
                              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Status</th>
                              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(() => {
                              const usersArray = Array.isArray(users) ? users : demoUsers;
                              const hostelsArray = Array.isArray(hostels) ? hostels : demoHostels;
                              return usersArray.map(user => {
                                const userHostel = user.hostelId;
                                return (
                                  <tr key={user._id}>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                      <strong>{user.name}</strong>
                                    </td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                      {user.email}
                                    </td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                      <span style={{
                                        background: user.role === 'admin' ? '#e3f2fd' : user.role === 'caretaker' ? '#fff3e0' : '#e8f5e8',
                                        color: user.role === 'admin' ? '#1976d2' : user.role === 'caretaker' ? '#f57c00' : '#2e7d32',
                                        padding: '4px 8px',
                                        borderRadius: '12px',
                                        fontSize: '0.8rem',
                                        fontWeight: '600'
                                      }}>
                                        {user.role}
                                      </span>
                                    </td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                      {typeof userHostel === 'object' ? userHostel?.name : hostels.find(h => h._id === userHostel)?.name || 'Not assigned'}
                                    </td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                      <span style={{
                                        background: user.isActive ? '#e8f5e8' : '#ffebee',
                                        color: user.isActive ? '#2e7d32' : '#c62828',
                                        padding: '4px 8px',
                                        borderRadius: '12px',
                                        fontSize: '0.8rem'
                                      }}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                      </span>
                                    </td>
                                    <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                      {user.role !== 'admin' && (
                                        <button
                                          onClick={() => {
                                            setConfirmMessage(`Are you sure you want to remove ${user.name} (${user.role}) from the system? This action cannot be undone.`);
                                            setPendingAction(() => () => handleDeleteUser(user._id));
                                            setShowConfirmDialog(true);
                                          }}
                                          style={{
                                            background: '#e74c3c',
                                            color: 'white',
                                            border: 'none',
                                            padding: '6px 12px',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem',
                                            transition: 'background 0.2s'
                                          }}
                                          onMouseOver={(e) => e.target.style.background = '#c0392b'}
                                          onMouseOut={(e) => e.target.style.background = '#e74c3c'}
                                          title={`Remove ${user.name}`}
                                        >
                                          Remove
                                        </button>
                                      )}
                                      {user.role === 'admin' && (
                                        <span style={{
                                          color: '#999',
                                          fontSize: '0.8rem',
                                          fontStyle: 'italic'
                                        }}>
                                          Admin
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              });
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  padding: '2rem',
                  borderRadius: '20px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(102, 126, 234, 0.1)'
                }}>
                  <h2 style={{ marginBottom: '2rem', color: '#2c3e50' }}>Reports & Analytics</h2>

                  <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    overflow: 'hidden'
                  }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#f8f9fa' }}>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Hostel</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Students</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Total Issues</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Resolved</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Pending</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #e1e8ed' }}>Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reports.map((report, index) => {
                            const isSelected = String(selectedHostel) === String(report.hostelId);
                            return (
                              <React.Fragment key={index}>
                                <tr style={{ background: isSelected ? 'rgba(102, 126, 234, 0.05)' : 'transparent' }}>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <strong style={{ color: '#2c3e50' }}>{report.hostelName}</strong>
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <span style={{
                                      background: '#e3f2fd',
                                      color: '#1976d2',
                                      padding: '4px 8px',
                                      borderRadius: '12px',
                                      fontSize: '0.8rem',
                                      fontWeight: '600'
                                    }}>
                                      {report.totalStudents}
                                    </span>
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <span style={{
                                      background: '#fff3e0',
                                      color: '#f57c00',
                                      padding: '4px 8px',
                                      borderRadius: '12px',
                                      fontSize: '0.8rem',
                                      fontWeight: '600'
                                    }}>
                                      {report.totalIssues}
                                    </span>
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <span style={{
                                      background: '#e8f5e8',
                                      color: '#2e7d32',
                                      padding: '4px 8px',
                                      borderRadius: '12px',
                                      fontSize: '0.8rem',
                                      fontWeight: '600'
                                    }}>
                                      {report.resolvedIssues}
                                    </span>
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <span style={{
                                      background: '#ffebee',
                                      color: '#c62828',
                                      padding: '4px 8px',
                                      borderRadius: '12px',
                                      fontSize: '0.8rem',
                                      fontWeight: '600'
                                    }}>
                                      {report.pendingIssues}
                                    </span>
                                  </td>
                                  <td style={{ padding: '12px', borderBottom: '1px solid #e1e8ed' }}>
                                    <button
                                      onClick={() => setSelectedHostel(isSelected ? '' : report.hostelId)}
                                      style={{
                                        background: isSelected ? '#7f8c8d' : '#667eea',
                                        color: 'white',
                                        border: 'none',
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '0.8rem'
                                      }}
                                    >
                                      {isSelected ? 'Hide Issues' : 'View Issues'}
                                    </button>
                                  </td>
                                </tr>
                                {isSelected && (
                                  <tr>
                                    <td colSpan="6" style={{ padding: '1.5rem', background: '#f8fafc', borderBottom: '1px solid #e1e8ed' }}>
                                      <h4 style={{ margin: '0 0 1rem 0', color: '#2c3e50' }}>Issues for {report.hostelName}</h4>
                                      {report.issues.length === 0 ? (
                                        <p style={{ color: '#7f8c8d', margin: 0 }}>No issues reported for this hostel.</p>
                                      ) : (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                                          {report.issues.map(issue => (
                                            <div key={issue._id} style={{
                                              background: 'white',
                                              padding: '1rem',
                                              borderRadius: '8px',
                                              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                              borderLeft: `4px solid ${issue.priority === 'high' ? '#e74c3c' : issue.priority === 'medium' ? '#f39c12' : '#2ecc71'}`
                                            }}>
                                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <strong style={{ color: '#2c3e50' }}>{issue.title}</strong>
                                                <span style={{
                                                  fontSize: '0.7rem',
                                                  padding: '2px 6px',
                                                  borderRadius: '4px',
                                                  background: issue.status === 'resolved' ? '#dcfce7' : '#fef3c7',
                                                  color: issue.status === 'resolved' ? '#166534' : '#856404',
                                                  textTransform: 'uppercase',
                                                  fontWeight: '700'
                                                }}>{issue.status}</span>
                                              </div>
                                              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 0.5rem 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {issue.description}
                                              </p>
                                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                                                <span style={{ color: '#94a3b8' }}>
                                                  {new Date(issue.createdAt).toLocaleDateString()}
                                                </span>
                                                <button
                                                  onClick={() => {
                                                    setSelectedIssue(issue);
                                                    setShowIssueDetail(true);
                                                  }}
                                                  style={{ background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontWeight: '600', padding: 0 }}
                                                >
                                                  View Details →
                                                </button>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main >
      </div >

      {/* Issue Detail Modal */}
      {
        showIssueDetail && selectedIssue && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '12px',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '80vh',
              overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, color: '#2c3e50' }}>Issue Details</h2>
                <button
                  onClick={() => setShowIssueDetail(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    color: '#667781'
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#2c3e50' }}>Title:</strong> {selectedIssue.title}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#2c3e50' }}>Description:</strong> {selectedIssue.description}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#2c3e50' }}>Status:</strong>
                <span style={{
                  background: selectedIssue.status === 'resolved' ? '#e8f5e8' : '#fff3cd',
                  color: selectedIssue.status === 'resolved' ? '#2e7d32' : '#856404',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  marginLeft: '0.5rem'
                }}>
                  {selectedIssue.status}
                </span>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#2c3e50' }}>Priority:</strong>
                <span style={{
                  background: selectedIssue.priority === 'high' ? '#ffebee' : selectedIssue.priority === 'medium' ? '#fff3e0' : '#e8f5e8',
                  color: selectedIssue.priority === 'high' ? '#c62828' : selectedIssue.priority === 'medium' ? '#ef6c00' : '#2e7d32',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  marginLeft: '0.5rem'
                }}>
                  {selectedIssue.priority}
                </span>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#2c3e50' }}>Student:</strong> {
                  typeof selectedIssue.studentId === 'object'
                    ? `${selectedIssue.studentId.name} (${selectedIssue.studentId.rollNumber || 'N/A'})`
                    : (users.find(u => String(u._id) === String(selectedIssue.studentId))?.name || 'Unknown')
                }
                {selectedIssue.studentId?.email && <div style={{ fontSize: '0.85rem', color: '#666' }}>{selectedIssue.studentId.email}</div>}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#2c3e50' }}>Hostel:</strong> {
                  (typeof selectedIssue.hostelId === 'object' ? selectedIssue.hostelId.name : hostels.find(h => String(h._id) === String(selectedIssue.hostelId))?.name) || 'Unknown'
                }
              </div>

              {selectedIssue.hostelId?.caretakerId && (
                <div style={{ marginBottom: '1rem' }}>
                  <strong style={{ color: '#2c3e50' }}>Caretaker:</strong> {
                    typeof selectedIssue.hostelId.caretakerId === 'object'
                      ? `${selectedIssue.hostelId.caretakerId.name} (${selectedIssue.hostelId.caretakerId.phone || 'N/A'})`
                      : (users.find(u => String(u._id) === String(selectedIssue.hostelId.caretakerId))?.name || 'Unknown')
                  }
                </div>
              )}

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#2c3e50' }}>Created:</strong> {new Date(selectedIssue.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
        )
      }

      {/* Confirmation Dialog */}
      {
        showConfirmDialog && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '12px',
              maxWidth: '400px',
              width: '90%',
              textAlign: 'center'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#2c3e50' }}>Confirm Action</h3>
              <p style={{ margin: '0 0 1.5rem 0', color: '#667781' }}>{confirmMessage}</p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button
                  onClick={() => {
                    if (pendingAction) pendingAction();
                    setShowConfirmDialog(false);
                    setPendingAction(null);
                  }}
                  style={{
                    padding: '0.5rem 1rem',
                    border: 'none',
                    background: '#e74c3c',
                    color: 'white',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Confirm
                </button>
                <button
                  onClick={() => {
                    setShowConfirmDialog(false);
                    setPendingAction(null);
                  }}
                  style={{
                    padding: '0.5rem 1rem',
                    border: 'none',
                    background: '#95a5a6',
                    color: 'white',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )
      }
    </>
  );
};

export default AdminDashboardFixed;

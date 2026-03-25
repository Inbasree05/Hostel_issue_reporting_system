import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import NotificationBell from '../components/NotificationBell';
import './AdminManagement.css';

const AdminManagement = () => {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [issues, setIssues] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [unassignedStudents, setUnassignedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add Student Modal
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddCaretaker, setShowAddCaretaker] = useState(false);
  const [showAssignCaretaker, setShowAssignCaretaker] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showIssueDetail, setShowIssueDetail] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    password: '',
    roomNumber: '',
    rollNumber: '',
    course: '',
    year: '',
    phone: '',
    guardianName: '',
    guardianPhone: ''
  });

  // Add Hostel Modal
  const [showAddHostel, setShowAddHostel] = useState(false);
  const [newHostel, setNewHostel] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    totalRooms: '',
    contactNumber: '',
    email: '',
    amenities: ''
  });

  // Add Caretaker Modal
  const [newCaretaker, setNewCaretaker] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    department: ''
  });

  // Load data from API
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch hostels first
      try {
        const hostelsResponse = await api.get('/hostels');
        console.log('Hostels API response:', hostelsResponse);
        console.log('Hostels response data:', hostelsResponse.data);

        // Handle nested data structure: {hostels: [...]}
        const hostelsData = hostelsResponse.data.hostels || hostelsResponse.data.data || hostelsResponse.data;
        console.log('Processed hostels data:', hostelsData);

        if (hostelsData && Array.isArray(hostelsData)) {
          setHostels(hostelsData);
          console.log('Hostels loaded successfully:', hostelsData.length);
        } else {
          console.log('Invalid hostels response:', hostelsResponse);
          setHostels([]);
        }
      } catch (hostelError) {
        console.error('Error fetching hostels:', hostelError);
        setHostels([]);
      }

      // Fetch users
      try {
        console.log('Admin: Current user:', user);
        console.log('Admin: User role:', user?.role);
        console.log('Admin: User hostelId:', user?.hostelId);
        console.log('Admin: User token type:', user?.token?.startsWith('demo-token-') ? 'DEMO' : 'JWT');

        const usersResponse = await api.get('/users');
        console.log('Admin: Users API response:', usersResponse);
        console.log('Admin: Users response data:', usersResponse.data);
        console.log('Admin: Users response status:', usersResponse.status);

        // Handle nested data structure: {users: [...]} or direct array
        const usersData = usersResponse.data.users || usersResponse.data.data || usersResponse.data;
        console.log('Admin: Processed users data:', usersData);

        if (usersData && Array.isArray(usersData)) {
          setUsers(usersData);
          console.log('Admin: Users loaded successfully:', usersData.length);
          console.log('Admin: Students found:', usersData.filter(u => u.role === 'student').length);
          console.log('Admin: Caretakers found:', usersData.filter(u => u.role === 'caretaker').length);
        } else {
          console.log('Admin: Invalid users response:', usersResponse);
          console.log('Admin: Database returned no users - this is the real issue!');
          setUsers([]); // Don't use demo data - show the real problem
        }
      } catch (userError) {
        console.error('Admin: Error fetching users:', userError);
        console.error('Admin: Error response:', userError.response);
        console.error('Admin: Error status:', userError.response?.status);
        console.error('Admin: Error data:', userError.response?.data);
        console.log('Admin: Database query failed - this is the real issue!');
        setUsers([]); // Don't use demo data - show the real problem
      }

      // Fetch issues
      try {
        const issuesResponse = await api.get('/issues');
        const issuesData = issuesResponse.data.issues || issuesResponse.data.data || (Array.isArray(issuesResponse.data) ? issuesResponse.data : []);
        setIssues(issuesData);
        console.log('Issues loaded:', issuesData.length);
      } catch (issueError) {
        console.error('Error fetching issues:', issueError);
        setIssues([]);
      }

    } catch (error) {
      console.error('Error in loadData:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate unassigned students
  useEffect(() => {
    if (Array.isArray(users)) {
      const unassigned = users.filter(u => u.role === 'student' && !u.hostelId);
      setUnassignedStudents(unassigned);
    } else {
      setUnassignedStudents([]);
    }
  }, [users]);

  // Add new student
  const handleAddStudent = async () => {
    if (!selectedHostel || !newStudent.name || !newStudent.email || !newStudent.password) {
      alert('Please fill all required fields and select a hostel');
      return;
    }

    // Validate password length
    if (newStudent.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newStudent.email)) {
      alert('Please enter a valid email address');
      return;
    }

    try {
      const studentData = {
        ...newStudent,
        role: 'student',
        hostelId: selectedHostel,
        isActive: true
      };

      console.log('Submitting student data:', studentData); // Debug log

      const response = await api.post('/auth/register', studentData);

      console.log('Student API Response:', response); // Debug log
      console.log('Student Response data:', response.data); // Debug log

      if (response.data) {
        // Handle nested response structure
        const newStudentData = response.data.user || response.data.data || response.data;
        console.log('New student to add:', newStudentData);

        setUsers(prevUsers => [...prevUsers, newStudentData]);

        // Update hostel occupancy
        setHostels(prevHostels => prevHostels.map(h =>
          h._id === selectedHostel
            ? { ...h, currentOccupancy: (h.currentOccupancy || 0) + 1 }
            : h
        ));

        // Reset form
        setNewStudent({
          name: '',
          email: '',
          password: '',
          roomNumber: '',
          rollNumber: '',
          course: '',
          year: '',
          phone: '',
          guardianName: '',
          guardianPhone: ''
        });
        setSelectedHostel(null);
        setShowAddStudent(false);
        alert('Student added successfully!');
      }
    } catch (error) {
      console.error('Error adding student:', error);
      console.error('Error response:', error.response); // Debug log
      console.error('Error response data:', error.response?.data); // Debug log
      console.error('Error response status:', error.response?.status); // Debug log
      console.error('Error response headers:', error.response?.headers); // Debug log
      alert(`Failed to add student: ${error.response?.data?.message || error.message || 'Please try again.'}`);
    }
  };

  // Delete hostel
  const handleDeleteHostel = async (hostelId) => {
    if (!window.confirm('Are you sure you want to delete this hostel? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/hostels/${hostelId}`);
      setHostels(hostels.filter(h => h._id !== hostelId));
      alert('Hostel deleted successfully!');
    } catch (error) {
      console.error('Error deleting hostel:', error);
      alert('Failed to delete hostel. Please try again.');
    }
  };

  // Add new hostel
  const handleAddHostel = async () => {
    if (!newHostel.name || !newHostel.address) {
      alert('Please fill all required fields (Name and Address)');
      return;
    }

    try {
      console.log('Submitting hostel data:', newHostel); // Debug log

      const hostelData = {
        name: newHostel.name,
        address: newHostel.address,
        city: newHostel.city || '',
        state: newHostel.state || '',
        pincode: newHostel.pincode || '',
        totalRooms: parseInt(newHostel.totalRooms) || 0,
        contactNumber: newHostel.contactNumber || '',
        email: newHostel.email || '',
        amenities: newHostel.amenities ? newHostel.amenities.split(',').map(a => a.trim()).filter(a => a) : []
      };

      console.log('Processed hostel data:', hostelData); // Debug log

      const response = await api.post('/hostels', hostelData);

      console.log('API Response:', response); // Debug log
      console.log('Response data:', response.data); // Debug log

      if (response.data) {
        // Handle the nested response structure: {message: "...", hostel: {...}}
        const newHostel = response.data.hostel || response.data.data || response.data;
        console.log('New hostel to add:', newHostel);
        setHostels(prevHostels => [...prevHostels, newHostel]);

        // Reset form
        setNewHostel({
          name: '',
          address: '',
          city: '',
          state: '',
          pincode: '',
          totalRooms: '',
          contactNumber: '',
          email: '',
          amenities: ''
        });
        setShowAddHostel(false);
        alert('Hostel added successfully!');
      }
    } catch (error) {
      console.error('Error adding hostel:', error);
      alert('Failed to add hostel. Please try again.');
    }
  };

  // Add new caretaker
  const handleAddCaretaker = async () => {
    if (!newCaretaker.name || !newCaretaker.email || !newCaretaker.password) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const caretakerData = {
        ...newCaretaker,
        role: 'caretaker',
        hostelId: newCaretaker.hostelId || null,
        isActive: true
      };

      const response = await api.post('/auth/register', caretakerData);

      if (response.data) {
        setUsers([...users, response.data]);

        // Reset form
        setNewCaretaker({
          name: '',
          email: '',
          password: '',
          phone: '',
          department: '',
          hostelId: ''
        });
        setShowAddCaretaker(false);
        alert('Caretaker added successfully!');
      }
    } catch (error) {
      console.error('Error adding caretaker:', error);
      alert('Failed to add caretaker. Please try again.');
    }
  };

  // Assign student to hostel
  const handleAssignStudent = async (studentId, hostelId) => {
    if (!hostelId) return;

    try {
      await api.put(`/users/${studentId}`, { hostelId });
      setUsers(users.map(u =>
        u._id === studentId ? { ...u, hostelId } : u
      ));
      alert('Student assigned to hostel successfully!');
    } catch (error) {
      console.error('Error assigning student:', error);
      alert('Failed to assign student. Please try again.');
    }
  };

  // Assign caretaker to hostel
  const handleAssignCaretaker = async (caretakerId, hostelId) => {
    try {
      if (hostelId) {
        // Use the specialized assignment endpoint (Atomic update)
        await api.post('/hostels/assign-caretaker', { hostelId, caretakerId });
        
        // Update local state for hostels
        setHostels(hostels.map(h =>
          h._id === hostelId ? { ...h, caretakerId: caretakerId } : h
        ));
        
        // Update local state for users
        setUsers(users.map(u =>
          u._id === caretakerId ? { ...u, hostelId: hostelId } : u
        ));
      } else {
        // If unassigning, we still use the user update to clear hostelId
        await api.put(`/users/${caretakerId}`, { hostelId: null });
        
        setUsers(users.map(u =>
          u._id === caretakerId ? { ...u, hostelId: null } : u
        ));
        
        // Remove caretakerId from all hostels that had this caretaker
        setHostels(hostels.map(h =>
          h.caretakerId === caretakerId ? { ...h, caretakerId: null } : h
        ));
      }

      alert('Caretaker assignment updated successfully!');
    } catch (error) {
      console.error('Error assigning caretaker:', error);
      alert('Failed to assign caretaker. Please try again.');
    }
  };

  // Toggle user status
  const toggleUserStatus = async (userId) => {
    try {
      console.log('Toggling status for user:', userId);
      const user = users.find(u => u._id === userId);
      const newStatus = !user.isActive;

      const response = await api.put(`/users/${userId}`, { isActive: newStatus });
      console.log('Toggle status response:', response);

      setUsers(users.map(u =>
        u._id === userId ? { ...u, isActive: newStatus } : u
      ));
      alert('User status updated successfully!');
    } catch (error) {
      console.error('Error toggling user status:', error);
      console.error('Error response:', error.response);
      alert(`Failed to update user status: ${error.response?.data?.message || error.message || 'Please try again.'}`);
    }
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      console.log('Deleting user:', userId);
      const response = await api.delete(`/users/${userId}`);
      console.log('Delete user response:', response);

      setUsers(users.filter(u => u._id !== userId));
      alert('User deleted successfully!');
    } catch (error) {
      console.error('Error deleting user:', error);
      console.error('Error response:', error.response);
      alert(`Failed to delete user: ${error.response?.data?.message || error.message || 'Please try again.'}`);
    }
  };

  // Helper functions
  const getHostelName = (hostelId) => {
    if (!hostelId) return 'Not Assigned';
    const id = typeof hostelId === 'object' ? hostelId._id : hostelId;
    const hostel = hostels.find(h => String(h._id) === String(id));
    return hostel ? hostel.name : 'Unknown';
  };

  const getCaretakerName = (caretakerId) => {
    if (!caretakerId) return 'Not Assigned';

    // Handle both string ID and object with caretaker details
    // If it's already populated with a name, use it
    if (typeof caretakerId === 'object' && caretakerId.name) {
      return caretakerId.name;
    }

    const caretakerIdStr = (caretakerId && typeof caretakerId === 'object') ? (caretakerId._id || caretakerId.id) : caretakerId;

    if (!caretakerIdStr) return 'Not Assigned';

    const caretaker = users.find(u => String(u._id) === String(caretakerIdStr));
    return caretaker ? caretaker.name : 'Unknown';
  };

  const getHostelCaretakerName = (hostelId) => {
    if (!hostelId) return 'Not Assigned';
    const id = (hostelId && typeof hostelId === 'object') ? hostelId._id : hostelId;
    const hostel = hostels.find(h => String(h._id) === String(id));
    return hostel ? getCaretakerName(hostel.caretakerId) : 'Unknown';
  };

  // Get hostel statistics
  const getHostelStats = (hostelId) => {
    const targetHostelId = String(hostelId);

    const hostelStudents = Array.isArray(users) ? users.filter(u => {
      if (u.role !== 'student' || !u.hostelId) return false;
      const studentHostelId = (u.hostelId && typeof u.hostelId === 'object') ? u.hostelId._id : u.hostelId;
      return String(studentHostelId) === targetHostelId;
    }) : [];

    const hostelIssues = Array.isArray(issues) ? issues.filter(i => {
      const issueHostelId = (i.hostelId && typeof i.hostelId === 'object') ? i.hostelId._id : i.hostelId;
      return String(issueHostelId) === targetHostelId;
    }) : [];

    return {
      totalStudents: hostelStudents.length,
      totalIssues: hostelIssues.length,
      pendingIssues: hostelIssues.filter(i => i.status === 'pending').length,
      resolvedIssues: hostelIssues.filter(i => i.status === 'resolved').length
    };
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>;
  }

  if (error) {
    return <div style={{ padding: '20px', color: 'red', textAlign: 'center' }}>{error}</div>;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-dashboard-wrapper">
      <header className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p style={{ margin: '5px 0 0 0', opacity: 0.8 }}>Manage hostels, users, and students from one place</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button className="nav-btn-premium" onClick={() => navigate('/announcements')}>Notice Board</button>
          <button className="nav-btn-premium" onClick={() => navigate('/requests')}>Approvals</button>
          <button className="nav-btn-premium" onClick={() => navigate('/mess')}>Mess</button>
          <NotificationBell />
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="tab-nav">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          Students
        </button>
        <button
          className={`tab-btn ${activeTab === 'addUsers' ? 'active' : ''}`}
          onClick={() => setActiveTab('addUsers')}
        >
          Add Users
        </button>
        <button
          className={`tab-btn ${activeTab === 'hostels' ? 'active' : ''}`}
          onClick={() => setActiveTab('hostels')}
        >
          Hostels
        </button>
        <button
          className={`tab-btn ${activeTab === 'issues' ? 'active' : ''}`}
          onClick={() => setActiveTab('issues')}
        >
          Issues
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="tab-content-fade">
          <h2 style={{ marginBottom: '25px', color: '#1a1a1a', fontWeight: 600 }}>System Insights</h2>
          <div className="overview-grid">
            <div className="stat-card-premium stat-card-students">
              <h3>Total Students</h3>
              <div className="stat-value">
                {Array.isArray(users) ? users.filter(u => u.role === 'student').length : 0}
              </div>
            </div>
            <div className="stat-card-premium stat-card-caretakers">
              <h3>Total Caretakers</h3>
              <div className="stat-value">
                {Array.isArray(users) ? users.filter(u => u.role === 'caretaker').length : 0}
              </div>
            </div>
            <div className="stat-card-premium stat-card-hostels">
              <h3>Active Hostels</h3>
              <div className="stat-value">
                {Array.isArray(hostels) ? hostels.length : 0}
              </div>
            </div>
            <div className="stat-card-premium stat-card-issues">
              <h3>Reported Issues</h3>
              <div className="stat-value">
                {Array.isArray(issues) ? issues.length : 0}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ color: '#1a1a1a', fontWeight: 600, margin: 0 }}>Recent Issues</h3>
              <button
                className="btn-premium"
                style={{ background: '#f8f9fa', color: 'var(--primary)', padding: '8px 16px', fontSize: '0.9rem' }}
                onClick={() => setActiveTab('issues')}
              >
                View All →
              </button>
            </div>
            <div className="table-container-premium">
              <table className="table-premium">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Student</th>
                    <th>Hostel</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(Array.isArray(issues) ? [...issues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5) : []).map(issue => (
                    <tr key={issue._id}>
                      <td style={{ fontWeight: 600 }}>{issue.title}</td>
                      <td>
                        {(issue.studentId && typeof issue.studentId === 'object') ? issue.studentId.name :
                          (users.find(u => String(u._id) === String(issue.studentId))?.name || 'Unknown')}
                      </td>
                      <td>{getHostelName(issue.hostelId)}</td>
                      <td>
                        <span className={`issue-status-badge status-${issue.status}`}>
                          {issue.status}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          color: issue.priority === 'high' ? 'var(--danger)' : issue.priority === 'medium' ? 'var(--warning)' : 'var(--success)',
                          fontWeight: '700',
                          fontSize: '0.8rem',
                          textTransform: 'uppercase'
                        }}>
                          {issue.priority}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => {
                            setSelectedIssue(issue);
                            setShowIssueDetail(true);
                          }}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#f0f4ff',
                            color: 'var(--primary)',
                            border: '1px solid #c7d2fe',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 600
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!issues || issues.length === 0) && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                        No issues reported yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="tab-content-fade">
          <h2 style={{ marginBottom: '25px', color: '#1a1a1a', fontWeight: 600 }}>Registered Students</h2>
          <div className="table-container-premium">
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email / Info</th>
                  <th>Room</th>
                  <th>Hostel</th>
                  <th>Course</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(Array.isArray(users) ? users.filter(u => u.role === 'student') : []).map(student => (
                  <tr key={student._id}>
                    <td style={{ fontWeight: 600 }}>{student.name}</td>
                    <td>
                      {student.email}
                      <div style={{ fontSize: '11px', color: '#888' }}>{student.phone || 'No phone'}</div>
                    </td>
                    <td>
                      <span style={{ background: '#f0f4ff', padding: '4px 10px', borderRadius: '6px', fontWeight: 600 }}>
                        {student.roomNumber || 'N/A'}
                      </span>
                    </td>
                    <td style={{ color: '#555' }}>{getHostelName(student.hostelId)}</td>
                    <td>{student.course || 'N/A'}</td>
                    <td>{student.year || 'N/A'}</td>
                    <td>
                      <span className={`badge-premium ${student.isActive ? 'badge-active' : 'badge-inactive'}`}>
                        {student.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => toggleUserStatus(student._id)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#fffbeb',
                            color: '#d97706',
                            border: '1px solid #fde68a',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 600
                          }}
                        >
                          Toggle
                        </button>
                        <button
                          onClick={() => handleDeleteUser(student._id)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#fff1f2',
                            color: '#e11d48',
                            border: '1px solid #fecdd3',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 600
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Users Tab */}
      {activeTab === 'addUsers' && (
        <div className="tab-content-fade">
          <h2 style={{ marginBottom: '25px', color: '#1a1a1a', fontWeight: 600 }}>Management Operations</h2>

          {/* Three action buttons */}
          <div className="action-btn-group">
            <button
              onClick={() => { setShowAddStudent(true); setShowAddCaretaker(false); setShowAssignCaretaker(false); }}
              className="btn-premium btn-primary-p"
            >
              Add Student
            </button>
            <button
              onClick={() => { setShowAddStudent(false); setShowAddCaretaker(true); setShowAssignCaretaker(false); }}
              className="btn-premium btn-secondary-p"
            >
              Add Caretaker
            </button>
            <button
              onClick={() => { setShowAddStudent(false); setShowAddCaretaker(false); setShowAssignCaretaker(true); }}
              className="btn-premium btn-purple-p"
            >
              Assign Caretaker
            </button>
          </div>

          {/* Add Student Form */}
          {showAddStudent && (
            <div className="form-premium">
              <h3 style={{ color: 'var(--primary)', marginBottom: '20px' }}>Register New Student</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                <input className="input-premium" type="text" placeholder="Full Name *" value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} />
                <input className="input-premium" type="email" placeholder="Email Address *" value={newStudent.email} onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })} />
                <input className="input-premium" type="password" placeholder="Password *" value={newStudent.password} onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Room Number" value={newStudent.roomNumber} onChange={(e) => setNewStudent({ ...newStudent, roomNumber: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Roll Number" value={newStudent.rollNumber} onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Course / Department" value={newStudent.course} onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Year (e.g., 3rd Year)" value={newStudent.year} onChange={(e) => setNewStudent({ ...newStudent, year: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Phone Number" value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} />
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#444' }}>Assign to Hostel *</label>
                <select
                  className="input-premium"
                  value={selectedHostel || ''}
                  onChange={(e) => setSelectedHostel(e.target.value)}
                >
                  <option value="">Select a Hostel</option>
                  {hostels.map(hostel => (
                    <option key={hostel._id} value={hostel._id}>
                      {hostel.name} ({hostel.currentOccupancy || 0}/{hostel.totalRooms || '?'})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '15px' }}>
                <button className="btn-premium btn-primary-p" onClick={handleAddStudent}>Create Student Profile</button>
                <button className="btn-premium" style={{ background: '#eee' }} onClick={() => setShowAddStudent(false)}>Cancel</button>
              </div>
            </div>
          )}

          {/* Add Caretaker Form */}
          {showAddCaretaker && (
            <div className="form-premium">
              <h3 style={{ color: 'var(--primary)', marginBottom: '20px' }}>Register New Caretaker</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                <input className="input-premium" type="text" placeholder="Full Name *" value={newCaretaker.name} onChange={(e) => setNewCaretaker({ ...newCaretaker, name: e.target.value })} />
                <input className="input-premium" type="email" placeholder="Email Address *" value={newCaretaker.email} onChange={(e) => setNewCaretaker({ ...newCaretaker, email: e.target.value })} />
                <input className="input-premium" type="password" placeholder="Password *" value={newCaretaker.password} onChange={(e) => setNewCaretaker({ ...newCaretaker, password: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Employee ID" value={newCaretaker.employeeId} onChange={(e) => setNewCaretaker({ ...newCaretaker, employeeId: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Department" value={newCaretaker.department} onChange={(e) => setNewCaretaker({ ...newCaretaker, department: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Phone Number" value={newCaretaker.phone} onChange={(e) => setNewCaretaker({ ...newCaretaker, phone: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <button className="btn-premium btn-secondary-p" onClick={handleAddCaretaker}>Register Caretaker</button>
                <button className="btn-premium" style={{ background: '#eee' }} onClick={() => setShowAddCaretaker(false)}>Cancel</button>
              </div>
            </div>
          )}

          {/* Assign Caretaker to Hostels Form */}
          {showAssignCaretaker && (
            <div className="tab-content-fade">
              <h3 style={{ color: 'var(--primary)', marginBottom: '20px' }}>Hostel Caretaker Assignments</h3>
              <div className="table-container-premium">
                <table className="table-premium">
                  <thead>
                    <tr>
                      <th>Caretaker Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Assigned Hostel</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(users) ? users.filter(u => u.role === 'caretaker') : []).map(caretaker => (
                      <tr key={caretaker._id}>
                        <td style={{ fontWeight: 600 }}>{caretaker.name}</td>
                        <td>{caretaker.email}</td>
                        <td>{caretaker.department || 'N/A'}</td>
                        <td>
                          <select
                            className="input-premium"
                            onChange={(e) => handleAssignCaretaker(caretaker._id, e.target.value)}
                            value={caretaker.hostelId || ''}
                            style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '10px' }}
                          >
                            <option value="">Unassigned</option>
                            {hostels.map(hostel => (
                              <option key={hostel._id} value={hostel._id}>
                                {hostel.name}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hostels Tab */}
      {activeTab === 'hostels' && (
        <div className="tab-content-fade">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h2 style={{ color: '#1a1a1a', fontWeight: 600, margin: 0 }}>Hostel Portfolio</h2>
            <button
              className="btn-premium btn-primary-p"
              onClick={() => setShowAddHostel(true)}
            >
              New Hostel
            </button>
          </div>

          {/* Add Hostel Form */}
          {showAddHostel && (
            <div className="form-premium">
              <h3 style={{ color: 'var(--primary)', marginBottom: '20px' }}>Register New Hostel</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                <input className="input-premium" type="text" placeholder="Hostel Name *" value={newHostel.name} onChange={(e) => setNewHostel({ ...newHostel, name: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Address *" value={newHostel.address} onChange={(e) => setNewHostel({ ...newHostel, address: e.target.value })} />
                <input className="input-premium" type="text" placeholder="City" value={newHostel.city} onChange={(e) => setNewHostel({ ...newHostel, city: e.target.value })} />
                <input className="input-premium" type="text" placeholder="State" value={newHostel.state} onChange={(e) => setNewHostel({ ...newHostel, state: e.target.value })} />
                <input className="input-premium" type="number" placeholder="Total Rooms" value={newHostel.totalRooms} onChange={(e) => setNewHostel({ ...newHostel, totalRooms: e.target.value })} />
                <input className="input-premium" type="text" placeholder="Contact Number" value={newHostel.contactNumber} onChange={(e) => setNewHostel({ ...newHostel, contactNumber: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <button className="btn-premium btn-primary-p" onClick={handleAddHostel}>Confirm Registration</button>
                <button className="btn-premium" style={{ background: '#eee' }} onClick={() => setShowAddHostel(false)}>Cancel</button>
              </div>
            </div>
          )}

          <div className="hostel-grid-premium">
            {hostels.map((hostel, index) => {
              const stats = getHostelStats(hostel._id);
              return (
                <div key={hostel._id || index} className="hostel-card-premium">
                  <h3>{hostel.name || 'Unknown Hostel'}</h3>
                  <div style={{ color: '#666', fontSize: '14px', marginBottom: '15px' }}>
                    <strong>📍 Location:</strong> {hostel.address}, {hostel.city}
                  </div>

                  <div className="hostel-stat-box">
                    <div>
                      <div style={{ fontSize: '12px', color: '#888' }}>TOTAL ROOMS</div>
                      <div style={{ fontWeight: 700 }}>{hostel.totalRooms || 0}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#888' }}>STUDENTS</div>
                      <div style={{ fontWeight: 700 }}>{stats.totalStudents || 0}</div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '15px', padding: '15px', background: '#f0f4ff', borderRadius: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#4361ee', fontWeight: 600 }}>CHIEF CARETAKER</div>
                    <div style={{ fontWeight: 600 }}>{getCaretakerName(hostel.caretakerId)}</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
                    <div style={{ padding: '10px', background: '#fef3f2', borderRadius: '10px', textAlign: 'center' }}>
                      <div style={{ fontSize: '10px', color: '#f72585' }}>PENDING</div>
                      <div style={{ fontWeight: 700, color: '#f72585' }}>{stats.pendingIssues || 0}</div>
                    </div>
                    <div style={{ padding: '10px', background: '#f0fdf4', borderRadius: '10px', textAlign: 'center' }}>
                      <div style={{ fontSize: '10px', color: '#166534' }}>RESOLVED</div>
                      <div style={{ fontWeight: 700, color: '#166534' }}>{stats.resolvedIssues || 0}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteHostel(hostel._id)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: '#fff1f2',
                      color: '#e11d48',
                      border: '1px solid #fecdd3',
                      borderRadius: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    Remove Hostel
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Issues Tab */}
      {activeTab === 'issues' && (
        <div className="tab-content-fade">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h2 style={{ color: '#1a1a1a', fontWeight: 600, margin: 0 }}>All Reported Issues</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <select
                className="input-premium"
                style={{ width: 'auto', padding: '8px 15px' }}
                onChange={(e) => {
                  // Basic filtering could be added here
                }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="issues-grid-premium">
            {(Array.isArray(issues) ? issues : []).map(issue => (
              <div
                key={issue._id}
                className={`issue-card-premium priority-${issue.priority}`}
                onClick={() => {
                  setSelectedIssue(issue);
                  setShowIssueDetail(true);
                }}
              >
                <div className="issue-card-header">
                  <h4>{issue.title}</h4>
                  <span className={`issue-status-badge status-${issue.status}`}>
                    {issue.status}
                  </span>
                </div>
                <div className="issue-card-body">
                  <p>{issue.description}</p>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#666', fontWeight: 600 }}>
                  📍 {getHostelName(issue.hostelId)}
                </div>
                <div className="issue-card-footer">
                  <span>👤 {(issue.studentId && typeof issue.studentId === 'object') ? issue.studentId.name : (users.find(u => String(u._id) === String(issue.studentId))?.name || 'Unknown')}</span>
                  <span>📅 {new Date(issue.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
            {(!issues || issues.length === 0) && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', background: 'white', borderRadius: '20px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📋</div>
                <h3 style={{ color: '#ccc' }}>No issues found</h3>
                <p style={{ color: '#888' }}>When students report problems, they will appear here.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Issue Detail Modal */}
      {showIssueDetail && selectedIssue && (
        <div className="modal-overlay" onClick={() => setShowIssueDetail(false)}>
          <div className="modal-content-premium" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setShowIssueDetail(false)}>×</button>
            <h2 style={{ marginBottom: '30px', color: 'var(--primary)', fontWeight: 800, fontSize: '1.8rem' }}>Issue Intelligence</h2>

            <div className="detail-section">
              <span className="detail-label">Subject / Title</span>
              <div className="detail-value" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{selectedIssue.title}</div>
            </div>

            <div className="detail-grid">
              <div className="detail-section">
                <span className="detail-label">Current Status</span>
                <span className={`detail-badge-pill status-${selectedIssue.status}`}>
                  {selectedIssue.status.toUpperCase()}
                </span>
              </div>
              <div className="detail-section">
                <span className="detail-label">Priority Level</span>
                <span className="detail-badge-pill" style={{
                  background: selectedIssue.priority === 'high' ? '#fff1f2' : selectedIssue.priority === 'medium' ? '#fffbeb' : '#f0fdf4',
                  color: selectedIssue.priority === 'high' ? '#e11d48' : selectedIssue.priority === 'medium' ? '#d97706' : '#166534'
                }}>
                  {selectedIssue.priority.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="detail-section">
              <span className="detail-label">Detailed Description</span>
              <div className="detail-value" style={{ background: '#f8f9fa', padding: '20px', borderRadius: '15px', border: '1px solid #eee' }}>
                {selectedIssue.description}
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '30px 0' }} />

            <div className="detail-grid">
              <div className="detail-section">
                <span className="detail-label">Reported By</span>
                <div className="detail-value">
                  {(selectedIssue.studentId && typeof selectedIssue.studentId === 'object') ? selectedIssue.studentId.name : (users.find(u => String(u._id) === String(selectedIssue.studentId))?.name || 'Unknown')}
                  <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '2px' }}>
                    Room No: {(selectedIssue.studentId && typeof selectedIssue.studentId === 'object' ? selectedIssue.studentId.roomNumber : users.find(u => String(u._id) === String(selectedIssue.studentId))?.roomNumber) || 'N/A'}
                  </div>
                </div>
              </div>
              <div className="detail-section">
                <span className="detail-label">Hostel & Caretaker</span>
                <div className="detail-value">
                  {getHostelName(selectedIssue.hostelId)}
                  <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '2px' }}>
                    Caretaker: {getHostelCaretakerName(selectedIssue.hostelId)}
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <span className="detail-label">Submission Date</span>
              <div className="detail-value">
                {new Date(selectedIssue.createdAt).toLocaleString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>

            <div style={{ marginTop: '30px' }}>
              <button
                className="btn-premium btn-primary-p"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setShowIssueDetail(false)}
              >
                Close Insights
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;

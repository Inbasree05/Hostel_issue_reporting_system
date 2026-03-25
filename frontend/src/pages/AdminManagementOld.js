import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const AdminManagement = () => {
  const { user, token } = useContext(AuthContext);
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

  // Add Caretaker Modal
  const [showAddCaretaker, setShowAddCaretaker] = useState(false);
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
      
      // Fetch users
      const usersResponse = await api.get('/users');
      if (usersResponse.data) {
        setUsers(usersResponse.data);
      }
      
      // Fetch hostels
      const hostelsResponse = await api.get('/hostels');
      if (hostelsResponse.data) {
        setHostels(hostelsResponse.data);
      }
      
      // Fetch issues
      const issuesResponse = await api.get('/issues');
      if (issuesResponse.data) {
        setIssues(issuesResponse.data);
      }
      
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Update unassigned students when users or hostels change
  useEffect(() => {
    const unassigned = users.filter(u => 
      u.role === 'student' && (!u.hostelId || u.hostelId === '')
    );
    setUnassignedStudents(unassigned);
  }, [users]);

  // Add new student
  const handleAddStudent = async () => {
    if (!selectedHostel || !newStudent.name || !newStudent.email || !newStudent.password) {
      alert('Please fill all required fields and select a hostel');
      return;
    }

    try {
      const studentData = {
        ...newStudent,
        role: 'student',
        hostelId: selectedHostel,
        isActive: true
      };

      const response = await api.post('/auth/register', studentData);
      
      if (response.data) {
        setUsers([...users, response.data]);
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
        setShowAddStudent(false);
        setSelectedHostel(null);
        alert('Student added successfully!');
      }
    } catch (error) {
      console.error('Error adding student:', error);
      alert('Failed to add student. Please try again.');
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
        isActive: true
      };

      const response = await api.post('/auth/register', caretakerData);
      
      if (response.data) {
        setUsers([...users, response.data]);
        setNewCaretaker({
          name: '',
          email: '',
          password: '',
          phone: '',
          department: ''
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
      const response = await api.put(`/users/${studentId}`, { hostelId });
      
      if (response.data) {
        setUsers(prevUsers => 
          prevUsers.map(u => 
            u._id === studentId ? { ...u, hostelId } : u
          )
        );
        
        // Update hostel occupancy
        const hostelResponse = await api.get(`/hostels/${hostelId}`);
        if (hostelResponse.data) {
          setHostels(prevHostels =>
            prevHostels.map(h => 
              h._id === hostelId ? hostelResponse.data : h
            )
          );
        }
        
        alert('Student assigned successfully!');
      }
    } catch (error) {
      console.error('Error assigning student:', error);
      alert('Failed to assign student. Please try again.');
    }
  };

  // Assign caretaker to hostel
  const handleAssignCaretaker = async (caretakerId, hostelId) => {
    try {
      const response = await api.put(`/users/${caretakerId}`, { hostelId });
      
      if (response.data) {
        setUsers(prevUsers => 
          prevUsers.map(u => 
            u._id === caretakerId ? { ...u, hostelId } : u
          )
        );
        
        // Update hostel caretaker
        if (hostelId) {
          const hostelResponse = await api.put(`/hostels/${hostelId}`, { caretakerId });
          if (hostelResponse.data) {
            setHostels(prevHostels =>
              prevHostels.map(h => 
                h._id === hostelId ? hostelResponse.data : h
              )
            );
          }
        }
        
        alert('Caretaker assigned successfully!');
      }
    } catch (error) {
      console.error('Error assigning caretaker:', error);
      alert('Failed to assign caretaker. Please try again.');
    }
  };

  // Toggle user status
  const toggleUserStatus = async (userId) => {
    try {
      const userToUpdate = users.find(u => u._id === userId);
      const response = await api.put(`/users/${userId}`, { 
        isActive: !userToUpdate.isActive 
      });
      
      if (response.data) {
        setUsers(prevUsers =>
          prevUsers.map(u =>
            u._id === userId ? { ...u, isActive: !u.isActive } : u
          )
        );
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
      alert('Failed to update user status. Please try again.');
    }
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await api.delete(`/users/${userId}`);
      setUsers(prevUsers => prevUsers.filter(u => u._id !== userId));
      alert('User deleted successfully!');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user. Please try again.');
    }
  };

  // Get hostel statistics
  const getHostelStats = (hostelId) => {
    const hostelStudents = users.filter(u => u.role === 'student' && u.hostelId === hostelId);
    const hostelIssues = issues.filter(i => i.hostelId === hostelId);
    
    return {
      totalStudents: hostelStudents.length,
      totalIssues: hostelIssues.length,
      pendingIssues: hostelIssues.filter(i => i.status === 'pending').length,
      resolvedIssues: hostelIssues.filter(i => i.status === 'resolved').length,
      inProgressIssues: hostelIssues.filter(i => i.status === 'in-progress').length,
      verifiedIssues: hostelIssues.filter(i => i.status === 'verified').length,
      assignedIssues: hostelIssues.filter(i => i.status === 'assigned').length
    };
  };

  // Get hostel name
  const getHostelName = (hostelId) => {
    const hostel = hostels.find(h => h._id === hostelId);
    return hostel ? hostel.name : 'Not Assigned';
  };

  // Get caretaker name
  const getCaretakerName = (caretakerId) => {
    const caretaker = users.find(u => u._id === caretakerId);
    return caretaker ? caretaker.name : 'Not Assigned';
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={loadData}>Retry</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user?.name}</p>
        <button onClick={loadData} style={{ padding: '8px 16px', marginRight: '10px' }}>
          Refresh Data
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button 
          style={{ 
            padding: '8px 16px', 
            marginRight: '10px',
            backgroundColor: activeTab === 'overview' ? '#007bff' : '#f8f9fa',
            color: activeTab === 'overview' ? 'white' : 'black',
            border: '1px solid #dee2e6'
          }}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          style={{ 
            padding: '8px 16px', 
            marginRight: '10px',
            backgroundColor: activeTab === 'users' ? '#007bff' : '#f8f9fa',
            color: activeTab === 'users' ? 'white' : 'black',
            border: '1px solid #dee2e6'
          }}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button 
          style={{ 
            padding: '8px 16px', 
            marginRight: '10px',
            backgroundColor: activeTab === 'hostels' ? '#007bff' : '#f8f9fa',
            color: activeTab === 'hostels' ? 'white' : 'black',
            border: '1px solid #dee2e6'
          }}
          onClick={() => setActiveTab('hostels')}
        >
          Hostels
        </button>
        <button 
          style={{ 
            padding: '8px 16px', 
            marginRight: '10px',
            backgroundColor: activeTab === 'assignments' ? '#007bff' : '#f8f9fa',
            color: activeTab === 'assignments' ? 'white' : 'black',
            border: '1px solid #dee2e6'
          }}
          onClick={() => setActiveTab('assignments')}
        >
          Assignments
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div>
          <h2>Overview</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div style={{ padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px' }}>
              <h3>Total Students</h3>
              <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {users.filter(u => u.role === 'student').length}
              </p>
            </div>
            <div style={{ padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px' }}>
              <h3>Total Caretakers</h3>
              <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {users.filter(u => u.role === 'caretaker').length}
              </p>
            </div>
            <div style={{ padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px' }}>
              <h3>Total Hostels</h3>
              <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {hostels.length}
              </p>
            </div>
            <div style={{ padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px' }}>
              <h3>Total Issues</h3>
              <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {issues.length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>User Management</h2>
            <div>
              <button 
                onClick={() => setShowAddStudent(true)}
                style={{ padding: '8px 16px', marginRight: '10px', backgroundColor: '#28a745', color: 'white', border: 'none' }}
              >
                Add Student
              </button>
              <button 
                onClick={() => setShowAddCaretaker(true)}
                style={{ padding: '8px 16px', backgroundColor: '#17a2b8', color: 'white', border: 'none' }}
              >
                Add Caretaker
              </button>
            </div>
          </div>

          {/* Students */}
          <div style={{ marginBottom: '30px' }}>
            <h3>Students ({users.filter(u => u.role === 'student').length})</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #dee2e6' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Room</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Hostel</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => u.role === 'student').map(student => (
                    <tr key={student._id}>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{student.name}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{student.email}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{student.roomNumber || 'N/A'}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{getHostelName(student.hostelId)}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '4px', 
                          backgroundColor: student.isActive ? '#d4edda' : '#f8d7da',
                          color: student.isActive ? '#155724' : '#721c24'
                        }}>
                          {student.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                        <button 
                          onClick={() => toggleUserStatus(student._id)}
                          style={{ padding: '4px 8px', marginRight: '5px', backgroundColor: '#ffc107', border: 'none' }}
                        >
                          Toggle
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(student._id)}
                          style={{ padding: '4px 8px', backgroundColor: '#dc3545', color: 'white', border: 'none' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Caretakers */}
          <div>
            <h3>Caretakers ({users.filter(u => u.role === 'caretaker').length})</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #dee2e6' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Phone</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Hostel</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => u.role === 'caretaker').map(caretaker => (
                    <tr key={caretaker._id}>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{caretaker.name}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{caretaker.email}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{caretaker.phone || 'N/A'}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{getHostelName(caretaker.hostelId)}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '4px', 
                          backgroundColor: caretaker.isActive ? '#d4edda' : '#f8d7da',
                          color: caretaker.isActive ? '#155724' : '#721c24'
                        }}>
                          {caretaker.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                        <button 
                          onClick={() => toggleUserStatus(caretaker._id)}
                          style={{ padding: '4px 8px', marginRight: '5px', backgroundColor: '#ffc107', border: 'none' }}
                        >
                          Toggle
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(caretaker._id)}
                          style={{ padding: '4px 8px', backgroundColor: '#dc3545', color: 'white', border: 'none' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Hostels Tab */}
      {activeTab === 'hostels' && (
        <div>
          <h2>Hostel Management</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {hostels.map(hostel => {
              const stats = getHostelStats(hostel._id);
              return (
                <div key={hostel._id} style={{ border: '1px solid #dee2e6', borderRadius: '8px', padding: '20px' }}>
                  <h3>{hostel.name}</h3>
                  <p><strong>Address:</strong> {hostel.address}</p>
                  <p><strong>Capacity:</strong> {hostel.currentOccupancy || 0}/{hostel.capacity}</p>
                  <p><strong>Caretaker:</strong> {getCaretakerName(hostel.caretakerId)}</p>
                  <hr style={{ margin: '10px 0' }} />
                  <h4>Statistics</h4>
                  <p><strong>Total Students:</strong> {stats.totalStudents}</p>
                  <p><strong>Total Issues:</strong> {stats.totalIssues}</p>
                  <p><strong>Pending Issues:</strong> {stats.pendingIssues}</p>
                  <p><strong>Resolved Issues:</strong> {stats.resolvedIssues}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Assignments Tab */}
      {activeTab === 'assignments' && (
        <div>
          <h2>Assignments</h2>
          
          {/* Unassigned Students */}
          <div style={{ marginBottom: '30px' }}>
            <h3>Unassigned Students</h3>
            {unassignedStudents.length === 0 ? (
              <p>All students are assigned to hostels</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #dee2e6' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8f9fa' }}>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Email</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Assign to Hostel</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unassignedStudents.map(student => (
                      <tr key={student._id}>
                        <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{student.name}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{student.email}</td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                          <select 
                            onChange={(e) => handleAssignStudent(student._id, e.target.value)}
                            value=""
                            style={{ padding: '4px', width: '200px' }}
                          >
                            <option value="">Select Hostel</option>
                            {hostels.map(hostel => (
                              <option key={hostel._id} value={hostel._id}>
                                {hostel.name} ({hostel.currentOccupancy || 0}/{hostel.capacity})
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Caretaker Assignments */}
          <div>
            <h3>Caretaker Assignments</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #dee2e6' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Current Hostel</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Assign to Hostel</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => u.role === 'caretaker').map(caretaker => (
                    <tr key={caretaker._id}>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{caretaker.name}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{caretaker.email}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{getHostelName(caretaker.hostelId)}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>
                        <select 
                          onChange={(e) => handleAssignCaretaker(caretaker._id, e.target.value)}
                          value={caretaker.hostelId || ''}
                          style={{ padding: '4px', width: '200px' }}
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
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudent && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center' 
        }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '500px', maxHeight: '80vh', overflowY: 'auto' }}>
            <h3>Add New Student</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' }}>
              <input
                type="text"
                placeholder="Name *"
                value={newStudent.name}
                onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="email"
                placeholder="Email *"
                value={newStudent.email}
                onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="password"
                placeholder="Password *"
                value={newStudent.password}
                onChange={(e) => setNewStudent({...newStudent, password: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Room Number"
                value={newStudent.roomNumber}
                onChange={(e) => setNewStudent({...newStudent, roomNumber: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Roll Number"
                value={newStudent.rollNumber}
                onChange={(e) => setNewStudent({...newStudent, rollNumber: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Course"
                value={newStudent.course}
                onChange={(e) => setNewStudent({...newStudent, course: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Year"
                value={newStudent.year}
                onChange={(e) => setNewStudent({...newStudent, year: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Phone"
                value={newStudent.phone}
                onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Guardian Name"
                value={newStudent.guardianName}
                onChange={(e) => setNewStudent({...newStudent, guardianName: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Guardian Phone"
                value={newStudent.guardianPhone}
                onChange={(e) => setNewStudent({...newStudent, guardianPhone: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <div style={{ marginTop: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Hostel *</label>
              <select
                value={selectedHostel || ''}
                onChange={(e) => setSelectedHostel(e.target.value)}
                style={{ padding: '8px', width: '100%', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="">Select Hostel</option>
                {hostels.map(hostel => (
                  <option key={hostel._id} value={hostel._id}>
                    {hostel.name} ({hostel.currentOccupancy || 0}/{hostel.capacity})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button 
                onClick={() => {
                  setShowAddStudent(false);
                  setSelectedHostel(null);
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
                }}
                style={{ padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleAddStudent}
                style={{ padding: '8px 16px', backgroundColor: '#28a745', color: 'white', border: 'none' }}
              >
                Add Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Caretaker Modal */}
      {showAddCaretaker && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center' 
        }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '400px' }}>
            <h3>Add New Caretaker</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
              <input
                type="text"
                placeholder="Name *"
                value={newCaretaker.name}
                onChange={(e) => setNewCaretaker({...newCaretaker, name: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="email"
                placeholder="Email *"
                value={newCaretaker.email}
                onChange={(e) => setNewCaretaker({...newCaretaker, email: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="password"
                placeholder="Password *"
                value={newCaretaker.password}
                onChange={(e) => setNewCaretaker({...newCaretaker, password: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Phone"
                value={newCaretaker.phone}
                onChange={(e) => setNewCaretaker({...newCaretaker, phone: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
              <input
                type="text"
                placeholder="Department"
                value={newCaretaker.department}
                onChange={(e) => setNewCaretaker({...newCaretaker, department: e.target.value})}
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button 
                onClick={() => {
                  setShowAddCaretaker(false);
                  setNewCaretaker({
                    name: '',
                    email: '',
                    password: '',
                    phone: '',
                    department: ''
                  });
                }}
                style={{ padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleAddCaretaker}
                style={{ padding: '8px 16px', backgroundColor: '#17a2b8', color: 'white', border: 'none' }}
              >
                Add Caretaker
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;

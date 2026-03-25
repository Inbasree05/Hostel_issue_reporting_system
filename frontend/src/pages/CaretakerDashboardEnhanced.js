import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getFilteredIssues, getStudentsForHostel, getHostelById, updateGlobalIssue } from '../services/dataManager';
import { issueService, userService } from '../services/api';
import NotificationBell from '../components/NotificationBell';

const CaretakerDashboardEnhanced = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [students, setStudents] = useState([]);
  const [hostel, setHostel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [remark, setRemark] = useState('');
  const [comment, setComment] = useState('');
  const [issueComments, setIssueComments] = useState([]);
  const [commentLoading, setCommentLoading] = useState(false);

  // Enhanced state for filtering and management
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [availableRooms, setAvailableRooms] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        console.log('CaretakerDashboard: Loading data from database...');

        // Try to get real issues from database
        try {
          const issuesResponse = await issueService.getAllIssues({ hostelId: user.hostelId });
          const realIssues = issuesResponse.data.issues || [];
          console.log('CaretakerDashboard: Loaded issues from database:', realIssues.length);
          setIssues(realIssues);
        } catch (issueError) {
          console.error('CaretakerDashboard: Error loading issues from database:', issueError);
          setIssues([]); // Set empty array instead of demo data
        }

        // Try to get real students from database
        try {
          const hostelId = typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId;
          const usersResponse = await userService.getStudents(hostelId);
          console.log('CaretakerDashboard: Students from DB:', usersResponse.data.students);

          const allStudents = usersResponse.data.students || [];
          console.log('CaretakerDashboard: All students in DB:', allStudents);

          // Debug each student's data
          allStudents.forEach((student, index) => {
            console.log(`Student ${index + 1}:`, {
              name: student.name,
              course: student.course,
              phone: student.phone,
              roomNumber: student.roomNumber,
              hostelId: student.hostelId
            });
          });

          // Debug user object structure
          console.log('CaretakerDashboard: User object:', user);
          console.log('CaretakerDashboard: User hostelId:', user.hostelId);
          console.log('CaretakerDashboard: User hostel object:', user.hostel);

          // Filter students by caretaker's hostel (proper filtering)
          console.log('CaretakerDashboard: Filtering students by hostel...');

          const realStudents = allStudents.filter(u => {
            // Handle both string ID and populated object for hostelId
            const studentHostelId = typeof u.hostelId === 'object' ? u.hostelId._id : u.hostelId;
            const caretakerHostelId = typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId;

            console.log(`Student ${u.name}:`);
            console.log(`  - hostelId: ${studentHostelId} (${typeof studentHostelId})`);
            console.log(`  - Caretaker hostelId: ${caretakerHostelId} (${typeof caretakerHostelId})`);
            console.log(`  - Match: ${String(studentHostelId) === String(caretakerHostelId)}`);

            return String(studentHostelId) === String(caretakerHostelId);
          });

          console.log('CaretakerDashboard: Filtered students:', realStudents.length);
          setStudents(realStudents);

          // Generate available rooms based on hostel capacity
          if (user.hostelId) {
            const hostelInfo = await getHostelById(hostelId);
            const totalRooms = hostelInfo?.capacity || 100;
            const rooms = Array.from({ length: Math.ceil(totalRooms / 3) }, (_, i) => `Room ${i + 1}`);
            setAvailableRooms(rooms);
          }
        } catch (userError) {
          console.error('CaretakerDashboard: Error loading students from database:', userError);
          setStudents([]);
        }

        // Load hostel info
        if (user.hostelId) {
          const hostelId = typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId;
          const hostelInfo = await getHostelById(hostelId);
          setHostel(hostelInfo);
        }

      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  // Load comments when the issue modal opens
  useEffect(() => {
    if (showIssueModal && selectedIssue?._id) {
      const loadComments = async () => {
        setCommentLoading(true);
        try {
          const res = await issueService.getIssue(selectedIssue._id);
          const issueData = res.data.issue || res.data;
          setIssueComments(issueData.comments || []);
        } catch (e) {
          console.error('Failed to load comments:', e);
          setIssueComments(selectedIssue.comments || []);
        } finally {
          setCommentLoading(false);
        }
      };
      loadComments();
    }
  }, [showIssueModal, selectedIssue]);

  // Filter students by course
  const filteredStudents = students.filter(student => {
    if (selectedCourse === 'all') return true;
    return student.course === selectedCourse;
  });

  // Get unique courses from students
  const availableCourses = ['all', ...new Set(students.map(s => s.course).filter(Boolean))];

  // Get room occupancy
  const getRoomOccupancy = (roomNumber) => {
    const roomStudents = students.filter(s => s.roomNumber === roomNumber);
    return {
      current: roomStudents.length,
      available: 3 - roomStudents.length,
      students: roomStudents
    };
  };

  // Handle room assignment
  const handleAssignRoom = async (studentId, roomNumber) => {
    const roomOccupancy = getRoomOccupancy(roomNumber);
    if (roomOccupancy.current >= 3) {
      alert(`Room ${roomNumber} is already full (3/3 students)`);
      return;
    }

    try {
      // Update in database first
      const studentToUpdate = students.find(s => s._id === studentId);
      const updatedStudent = { ...studentToUpdate, roomNumber };

      console.log('Assigning room:', { studentId, roomNumber, updatedStudent });

      await userService.updateUser(studentId, updatedStudent);

      // Update local state
      const updatedStudents = students.map(student =>
        student._id === studentId ? updatedStudent : student
      );
      setStudents(updatedStudents);

      alert(`Student assigned to Room ${roomNumber}`);
      setShowStudentModal(false);
      setEditingStudent(null);
    } catch (error) {
      console.error('Error assigning room:', error);
      console.error('Error response:', error.response);
      alert(`Failed to assign room: ${error.response?.data?.message || error.message || 'Please try again.'}`);
    }
  };

  // Handle student editing
  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setShowStudentModal(true);
  };

  // Handle student update
  const handleUpdateStudent = async () => {
    if (!editingStudent) return;

    try {
      console.log('Updating student:', editingStudent);

      const response = await userService.updateUser(editingStudent._id, editingStudent);
      console.log('Update response:', response);

      // Update local state
      setStudents(students.map(s =>
        s._id === editingStudent._id ? editingStudent : s
      ));

      setShowStudentModal(false);
      setEditingStudent(null);

      // Refresh data from database to ensure we have latest values
      setTimeout(async () => {
        try {
          const usersResponse = await userService.getAllUsers();
          const allStudents = (usersResponse.data.users || []).filter(u => u.role === 'student');
          console.log('Refreshed students from DB:', allStudents);
          setStudents(allStudents);
        } catch (refreshError) {
          console.error('Error refreshing student data:', refreshError);
        }
      }, 500);

      alert('Student updated successfully!');
    } catch (error) {
      console.error('Error updating student:', error);
      console.error('Error response:', error.response);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      alert(`Failed to update student: ${error.response?.data?.message || error.message || 'Please try again.'}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const stats = {
    totalStudents: filteredStudents.length,
    totalIssues: issues.length,
    pendingIssues: issues.filter(i => i.status === 'pending').length,
    verifiedIssues: issues.filter(i => i.status === 'verified').length,
    assignedIssues: issues.filter(i => i.status === 'assigned').length,
    inProgressIssues: issues.filter(i => i.status === 'in-progress').length,
    resolvedIssues: issues.filter(i => i.status === 'resolved').length
  };

  const handleVerifyIssue = async (issueId) => {
    try {
      const response = await issueService.verifyIssue(issueId);
      const updatedIssue = response.data.issue;

      setIssues(prevIssues => prevIssues.map(i => i._id === issueId ? updatedIssue : i));
      updateGlobalIssue(issueId, updatedIssue);
      alert('Issue verified successfully!');
    } catch (error) {
      console.error('CaretakerDashboard: Error verifying issue:', error);
      alert('Failed to verify issue. Please try again.');
    }
  };

  const handleAssignDepartment = async (issueId, department) => {
    if (!department) return;
    try {
      const response = await issueService.assignIssue(issueId, { department });
      const updatedIssue = response.data.issue;

      setIssues(prevIssues => prevIssues.map(i => i._id === issueId ? updatedIssue : i));
      updateGlobalIssue(issueId, updatedIssue);
      alert('Issue assigned to department successfully!');
    } catch (error) {
      console.error('CaretakerDashboard: Error assigning issue to department:', error);
      alert('Failed to assign issue to department. Please try again.');
    }
  };

  const handleUpdateStatus = async (issueId, status) => {
    try {
      const response = await issueService.updateIssueStatus(issueId, status);
      const updatedIssue = response.data.issue;

      setIssues(prevIssues => prevIssues.map(i => i._id === issueId ? updatedIssue : i));
      updateGlobalIssue(issueId, updatedIssue);
      alert('Issue status updated successfully!');
    } catch (error) {
      console.error('CaretakerDashboard: Error updating issue status:', error);
      alert('Failed to update issue status. Please try again.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '5px solid #3498db',
            borderTop: '5px solid #f3f3f3',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="premium-wrapper fade-in">
      {/* Header */}
      <header className="premium-header">
        <div>
          <h1>Caretaker Dashboard</h1>
          <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontWeight: 500 }}>
            Welcome back, {user?.name} | <span style={{ opacity: 0.8 }}>Managing {user?.hostel ? user.hostel.name : 'Hostel'}</span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button className="premium-logout-btn" style={{ background: 'rgba(99, 102, 241, 0.2)', border: '1px solid rgba(99, 102, 241, 0.3)' }} onClick={() => navigate('/announcements')}>Notice Board</button>
          <button className="premium-logout-btn" style={{ background: 'rgba(236, 72, 153, 0.2)', border: '1px solid rgba(236, 72, 153, 0.3)' }} onClick={() => navigate('/requests')}>Approvals Hub</button>
          <button className="premium-logout-btn" style={{ background: 'rgba(6, 182, 212, 0.2)', border: '1px solid rgba(6, 182, 212, 0.3)' }} onClick={() => navigate('/mess')}>Mess Console</button>
          <NotificationBell />
          <button onClick={handleLogout} className="premium-logout-btn">
            Sign Out
          </button>
        </div>
      </header>

      <main>
        {/* Statistics Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px', marginBottom: '40px' }}>
          <div className="stat-card-premium" style={{ borderLeftColor: 'var(--primary)' }}>
            <div className="stat-label">Total Students</div>
            <div className="stat-value">{stats.totalStudents}</div>
          </div>

          <div className="stat-card-premium" style={{ borderLeftColor: 'var(--accent)' }}>
            <div className="stat-label">Total Issues</div>
            <div className="stat-value">{stats.totalIssues}</div>
          </div>

          <div className="stat-card-premium" style={{ borderLeftColor: 'var(--danger)' }}>
            <div className="stat-label">Pending Now</div>
            <div className="stat-value">{stats.pendingIssues}</div>
          </div>

          <div className="stat-card-premium" style={{ borderLeftColor: 'var(--success)' }}>
            <div className="stat-label">Successfully Resolved</div>
            <div className="stat-value">{stats.resolvedIssues}</div>
          </div>
        </div>

        {/* Student Management Section */}
        <div className="card-premium" style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Student Directory</h2>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>FILTER BY COURSE</span>
              <select
                className="input-premium"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                style={{ width: '200px', padding: '10px 15px' }}
              >
                {availableCourses.map(course => (
                  <option key={course} value={course}>
                    {course === 'all' ? 'All Departments' : course}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-container-premium">
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Student Informartion</th>
                  <th>Department</th>
                  <th>Room Assignment</th>
                  <th>Stay Status</th>
                  <th>Contact</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => {
                  const roomOccupancy = student.roomNumber ? getRoomOccupancy(student.roomNumber) : null;
                  return (
                    <tr key={student._id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{student.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{student.email}</div>
                      </td>
                      <td>
                        <span style={{ padding: '4px 10px', background: '#f0f4ff', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                          {student.course}
                        </span>
                      </td>
                      <td>
                        {student.roomNumber ? (
                          <div>
                            <span style={{ fontWeight: 600 }}>{student.roomNumber}</span>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Occupancy: {roomOccupancy?.current || 0}/3
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--danger)', fontWeight: 500 }}>Unassigned</span>
                        )}
                      </td>
                      <td>
                        {student.roomNumber ? (
                          <span style={{
                            background: roomOccupancy?.current >= 3 ? '#fff5f5' : '#f0fdf4',
                            color: roomOccupancy?.current >= 3 ? 'var(--danger)' : '#166534',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            border: `1px solid ${roomOccupancy?.current >= 3 ? '#feb2b2' : '#bbf7d0'}`
                          }}>
                            {roomOccupancy?.current >= 3 ? 'ROOM FULL' : 'AVAILABLE'}
                          </span>
                        ) : (
                          <span style={{ color: '#a0aec0' }}>-</span>
                        )}
                      </td>
                      <td style={{ fontWeight: 500 }}>{student.phone}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => handleEditStudent(student)}
                            className="btn-premium btn-premium-primary"
                            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                          >
                            Update
                          </button>
                          {(!student.roomNumber || (roomOccupancy?.available > 0)) && (
                            <button
                              onClick={() => setShowStudentModal(student)}
                              className="btn-premium btn-premium-secondary"
                              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                            >
                              Assign Room
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Issues Management Section */}
        <div className="card-premium">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Service Requests</h2>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ padding: '4px 12px', background: '#fef2f2', border: '1px solid #fee2e2', color: '#991b1b', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600 }}>
                {stats.pendingIssues} PENDING
              </div>
              <div style={{ padding: '4px 12px', background: '#f0fdf4', border: '1px solid #dcfce7', color: '#166534', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600 }}>
                {stats.resolvedIssues} RESOLVED
              </div>
            </div>
          </div>

          <div className="table-container-premium">
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Request Title</th>
                  <th>Student</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Current Status</th>
                  <th style={{ textAlign: 'right' }}>Management Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map(issue => {
                  const studentFromIssue = (issue.studentId && typeof issue.studentId === 'object') ? issue.studentId : null;
                  const studentName = studentFromIssue?.name || (typeof issue.studentId === 'string' ? 'Loading...' : 'Unknown');
                  const studentRoom = studentFromIssue?.roomNumber || '-';
                  const studentDepartment = studentFromIssue?.department || studentFromIssue?.course || '-';

                  const getStatusStyle = (status) => {
                    switch (status) {
                      case 'pending': return { bg: '#fff5f5', color: '#c53030', border: '#feb2b2' };
                      case 'verified': return { bg: '#f0f5ff', color: '#2b6cb0', border: '#bee3f8' };
                      case 'assigned': return { bg: '#faf5ff', color: '#6b46c1', border: '#e9d8fd' };
                      case 'in-progress': return { bg: '#fffaf0', color: '#b7791f', border: '#fef3c7' };
                      case 'resolved': return { bg: '#f0fdf4', color: '#2f855a', border: '#bbf7d0' };
                      default: return { bg: '#f7fafc', color: '#4a5568', border: '#edf2f7' };
                    }
                  };

                  const style = getStatusStyle(issue.status);

                  return (
                    <tr key={issue._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{issue.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '250px', whiteSpace: 'normal', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                          {issue.description}
                        </div>
                      </td>
                      <td style={{ fontWeight: 500 }}>{studentName}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>Room {studentRoom}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{studentDepartment}</div>
                      </td>
                      <td>
                        <span style={{ textTransform: 'capitalize', fontWeight: 500 }}>{issue.category}</span>
                      </td>
                      <td>
                        <span style={{
                          background: style.bg,
                          color: style.color,
                          border: `1px solid ${style.border}`,
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                        }}>
                          {issue.status}
                        </span>
                        {issue.department && (
                          <div style={{ fontSize: '0.7rem', color: '#718096', marginTop: '4px', fontWeight: 600 }}>
                            🛠 {issue.department}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          {issue.status === 'pending' && (
                            <button onClick={() => handleVerifyIssue(issue._id)} className="btn-premium" style={{ background: '#38a169', color: 'white', padding: '6px 12px', fontSize: '0.75rem' }}>
                              Verify
                            </button>
                          )}

                          {issue.status === 'verified' && (
                            <select
                              className="input-premium"
                              onChange={(e) => handleAssignDepartment(issue._id, e.target.value)}
                              style={{ width: '130px', padding: '6px 10px', fontSize: '0.75rem', height: 'auto' }}
                            >
                              <option value="">Assign Dept</option>
                              <option value="Electrical">Electrical</option>
                              <option value="Plumbing">Plumbing</option>
                              <option value="Maintenance">Maintenance</option>
                              <option value="Cleaning">Cleaning</option>
                            </select>
                          )}

                          {(issue.status === 'assigned' || issue.status === 'in-progress') && (
                            <select
                              className="input-premium"
                              onChange={(e) => handleUpdateStatus(issue._id, e.target.value)}
                              value={issue.status}
                              style={{ width: '130px', padding: '6px 10px', fontSize: '0.75rem', height: 'auto' }}
                            >
                              <option value="assigned">Assigned</option>
                              <option value="in-progress">Working</option>
                              <option value="resolved">Resolved</option>
                            </select>
                          )}

                          <button
                            onClick={() => {
                              setSelectedIssue(issue);
                              setShowIssueModal(true);
                            }}
                            className="btn-premium"
                            style={{ background: '#edf2f7', color: '#4a5568', padding: '6px 12px', fontSize: '0.75rem' }}
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {issues.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📋</div>
                <p style={{ fontWeight: 500 }}>No service requests found for this hostel.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Student Modal */}
      {showStudentModal && editingStudent && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, animation: 'fadeIn 0.3s ease-out' }}>
          <div className="card-premium" style={{ maxWidth: '500px', width: '90%', padding: '40px' }}>
            <h3 style={{ marginTop: 0, marginBottom: '25px', color: 'var(--primary)', fontSize: '1.4rem' }}>Managing Student Profile</h3>

            <div style={{ marginBottom: '20px' }}>
              <label className="stat-label" style={{ display: 'block', marginBottom: '8px' }}>FULL NAME</label>
              <input type="text" className="input-premium" value={editingStudent.name} readOnly style={{ background: '#f8f9fa', color: '#718096' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <label className="stat-label" style={{ display: 'block', marginBottom: '8px' }}>DEPARTMENT</label>
                <input type="text" className="input-premium" value={editingStudent.course || ''} onChange={(e) => setEditingStudent({ ...editingStudent, course: e.target.value })} />
              </div>
              <div>
                <label className="stat-label" style={{ display: 'block', marginBottom: '8px' }}>CONTACT</label>
                <input type="tel" className="input-premium" value={editingStudent.phone || ''} onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })} />
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <label className="stat-label" style={{ display: 'block', marginBottom: '8px' }}>ROOM ALLOCATION</label>
              <select
                className="input-premium"
                value={editingStudent.roomNumber || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, roomNumber: e.target.value })}
              >
                <option value="">Unassigned</option>
                {availableRooms.map(room => {
                  const occupancy = getRoomOccupancy(room);
                  const isDisabled = occupancy.current >= 3 && editingStudent.roomNumber !== room;
                  return (
                    <option key={room} value={room} disabled={isDisabled}>
                      {room} ({occupancy.current}/3 Filled) {isDisabled ? '- MAX CAPACITY' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
              <button onClick={handleUpdateStudent} className="btn-premium btn-premium-primary" style={{ flex: 1 }}>Save Changes</button>
              <button onClick={() => setShowStudentModal(false)} className="btn-premium" style={{ background: '#f7fafc', color: '#4a5568', flex: 1 }}>Dismiss</button>
            </div>
          </div>
        </div>
      )}

      {/* Issue Remark Modal */}
      {showIssueModal && selectedIssue && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, animation: 'fadeIn 0.3s ease-out' }}>
          <div className="card-premium" style={{ maxWidth: '600px', width: '90%', padding: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.4rem' }}>Request Details</h3>
                <span className="stat-label" style={{ fontSize: '0.7rem' }}>#{selectedIssue._id?.substring(0, 8)}</span>
              </div>
              <span style={{ padding: '4px 12px', background: '#f0f5ff', color: '#2b6cb0', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
                {selectedIssue.category?.toUpperCase()}
              </span>
            </div>

            <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '15px', marginBottom: '25px' }}>
              <div style={{ fontWeight: 700, marginBottom: '8px', fontSize: '1.1rem' }}>{selectedIssue.title}</div>
              <div style={{ color: '#4a5568', lineHeight: '1.6' }}>{selectedIssue.description}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
              <div>
                <label className="stat-label" style={{ display: 'block', marginBottom: '5px' }}>REPORTED BY</label>
                <div style={{ fontWeight: 600 }}>
                  {typeof selectedIssue.studentId === 'object' ? selectedIssue.studentId.name :
                    (students.find(s => String(s._id) === String(selectedIssue.studentId))?.name || 'Unknown')}
                </div>
              </div>
              <div>
                <label className="stat-label" style={{ display: 'block', marginBottom: '5px' }}>ROOM LOCATION</label>
                <div style={{ fontWeight: 600 }}>
                  {typeof selectedIssue.studentId === 'object' ? `Room ${selectedIssue.studentId.roomNumber || 'N/A'}` :
                    (`Room ${students.find(s => String(s._id) === String(selectedIssue.studentId))?.roomNumber || 'N/A'}`)}
                </div>
              </div>
            </div>

            {/* Comment Thread */}
            <div style={{ marginBottom: '25px' }}>
              <label className="stat-label" style={{ display: 'block', marginBottom: '12px' }}>💬 CONVERSATION THREAD</label>

              <div style={{
                height: '240px',
                overflowY: 'auto',
                background: '#f8fafc',
                borderRadius: '12px',
                padding: '15px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                border: '1px solid #e2e8f0'
              }}>
                {commentLoading ? (
                  <div style={{ textAlign: 'center', color: '#94a3b8', paddingTop: '80px' }}>Loading messages...</div>
                ) : issueComments.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#94a3b8', paddingTop: '80px' }}>No messages yet. Start the conversation below.</div>
                ) : (
                  issueComments.map((c, idx) => {
                    const isCaretaker = c.userId?._id === user?.id || c.userId === user?.id;
                    return (
                      <div key={idx} style={{
                        alignSelf: isCaretaker ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                        background: isCaretaker ? 'var(--primary, #4f46e5)' : '#fff',
                        color: isCaretaker ? '#fff' : '#1e293b',
                        padding: '10px 15px',
                        borderRadius: isCaretaker ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        border: isCaretaker ? 'none' : '1px solid #e2e8f0'
                      }}>
                        <div style={{ fontSize: '0.7rem', opacity: 0.7, marginBottom: '4px', fontWeight: 600 }}>
                          {c.userId?.name || (isCaretaker ? user?.name : 'Student')} &bull; {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div style={{ fontSize: '0.9rem' }}>{c.text}</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Reply Input */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input
                type="text"
                className="input-premium"
                placeholder="Type a reply..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={async (e) => {
                  if (e.key === 'Enter' && comment.trim()) {
                    try {
                      await issueService.addComment(selectedIssue._id, comment.trim());
                      setIssueComments(prev => [...prev, {
                        userId: { _id: user?.id, name: user?.name },
                        text: comment.trim(),
                        createdAt: new Date().toISOString()
                      }]);
                      setComment('');
                    } catch (err) { alert('Failed to send message'); }
                  }
                }}
                style={{ flex: 1 }}
              />
              <button
                className="btn-premium btn-premium-primary"
                style={{ padding: '10px 22px', whiteSpace: 'nowrap' }}
                onClick={async () => {
                  if (!comment.trim()) return;
                  try {
                    await issueService.addComment(selectedIssue._id, comment.trim());
                    setIssueComments(prev => [...prev, {
                      userId: { _id: user?.id, name: user?.name },
                      text: comment.trim(),
                      createdAt: new Date().toISOString()
                    }]);
                    setComment('');
                  } catch (err) { alert('Failed to send message'); }
                }}
              >
                Send
              </button>
            </div>

            <button onClick={() => { setShowIssueModal(false); setComment(''); setIssueComments([]); }} className="btn-premium" style={{ background: '#f7fafc', color: '#4a5568', width: '100%' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaretakerDashboardEnhanced;

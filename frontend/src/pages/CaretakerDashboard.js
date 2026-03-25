import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getFilteredIssues, getStudentsForHostel, getHostelById, subscribeToDataChanges } from '../services/dataManager';
import '../App.css';

const CaretakerDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [hostel, setHostel] = useState(null);
  const [students, setStudents] = useState([]);
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    console.log('CaretakerDashboard: useEffect triggered with user:', user);
    
    if (user && user.hostelId) {
      // Get hostel information
      const hostelData = getHostelById(user.hostelId);
      console.log('Found hostel data:', hostelData);
      setHostel(hostelData);

      // Get students in this hostel
      const hostelStudents = getStudentsForHostel(user.hostelId);
      console.log('Found hostel students:', hostelStudents);
      setStudents(hostelStudents);

      // Get issues for this hostel
      const hostelIssues = getFilteredIssues(user.role, user.id, user.hostelId);
      console.log('Found hostel issues:', hostelIssues);
      setIssues(hostelIssues);
    }

    // Subscribe to data changes
    const unsubscribe = subscribeToDataChanges({
      onIssuesChange: (newIssues) => {
        if (user && user.hostelId) {
          const updatedIssues = newIssues.filter(issue => issue.hostelId === user.hostelId);
          setIssues(updatedIssues);
        }
      },
      onUsersChange: (newUsers) => {
        if (user && user.hostelId) {
          const updatedStudents = newUsers.filter(u => u.role === 'student' && u.hostelId === user.hostelId);
          setStudents(updatedStudents);
        }
      }
    });

    return unsubscribe;
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="caretaker-dashboard-full">
        <h1>Please login to access dashboard</h1>
      </div>
    );
  }

  return (
    <div className="caretaker-dashboard-full">
      <nav className="navbar">
        <h1>HostelHub - Caretaker Dashboard</h1>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </nav>

      <div className="caretaker-content">
        <h2>Caretaker Dashboard</h2>
        <p>Welcome, {user?.name || 'Caretaker'}!</p>
        
        {/* Hostel Information */}
        {hostel && (
          <div className="hostel-info-card">
            <h3>{hostel.name}</h3>
            <p>{hostel.address}</p>
            <div className="hostel-stats">
              <span>Capacity: {hostel.currentOccupancy || 0}/{hostel.capacity}</span>
              <span>Students: {students.length}</span>
            </div>
            <div className="facilities">
              {hostel.facilities?.map((facility, idx) => (
                <span key={idx} className="facility-tag">{facility}</span>
              ))}
            </div>
          </div>
        )}

        {/* Students List */}
        <div className="students-section">
          <h3>Students in {hostel?.name || 'Hostel'}</h3>
          <div className="students-grid">
            {students.map(student => (
              <div key={student._id} className="student-card">
                <div className="student-info">
                  <h4>{student.name}</h4>
                  <p>{student.email}</p>
                  <p>Room: {student.roomNumber}</p>
                </div>
                <div className="student-issues">
                  <span>{issues.filter(i => i.reportedBy === student._id).length} Issues</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Issues List */}
        <div className="issues-section">
          <h3>Recent Issues</h3>
          <div className="issues-table">
            <table>
              <thead>
                <tr>
                  <th>Issue</th>
                  <th>Reported By</th>
                  <th>Category</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {issues.slice(0, 10).map(issue => (
                  <tr key={issue._id}>
                    <td>
                      <div className="issue-title">
                        <strong>{issue.title}</strong>
                        <small>{issue.description.substring(0, 50)}...</small>
                      </div>
                    </td>
                    <td>{students.find(s => s._id === issue.reportedBy)?.name || 'Unknown'}</td>
                    <td>
                      <span className="category-badge">{issue.category}</span>
                    </td>
                    <td>
                      <span className={`status-badge status-${issue.status}`}>{issue.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaretakerDashboard;

import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const CaretakerDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('CaretakerDashboard: Component mounted');
    console.log('CaretakerDashboard: User:', user);
    
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#f5f5f5', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        flexDirection: 'column'
      }}>
        <h1>Loading Caretaker Dashboard...</h1>
        <p>Please wait while we load your data.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#f5f5f5', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center'
      }}>
        <h1>Please login to access dashboard</h1>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* Header */}
      <header style={{ 
        background: '#2c3e50', 
        color: 'white', 
        padding: '1rem 2rem', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <h1 style={{ margin: 0 }}>Caretaker Dashboard</h1>
        <button 
          onClick={handleLogout}
          style={{ 
            background: '#e74c3c', 
            color: 'white', 
            border: 'none', 
            padding: '0.5rem 1rem', 
            borderRadius: '4px', 
            cursor: 'pointer' 
          }}
        >
          Logout
        </button>
      </header>

      {/* Main Content */}
      <main style={{ padding: '2rem' }}>
        {/* Welcome Section */}
        <div style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h2>Welcome, {user.name}!</h2>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role}</p>
          <p><strong>Hostel ID:</strong> {user.hostelId || 'Not assigned'}</p>
        </div>

        {/* Debug Information */}
        <div style={{ 
          background: '#fff3cd', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          border: '1px solid #ffc107'
        }}>
          <h3>Debug Information</h3>
          <p><strong>User ID:</strong> {user.id}</p>
          <p><strong>User Object:</strong> {JSON.stringify(user, null, 2)}</p>
        </div>

        {/* Stats Cards */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '1rem', 
          marginBottom: '2rem' 
        }}>
          <div style={{ 
            background: 'white', 
            padding: '1.5rem', 
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3>Total Students</h3>
            <p style={{ fontSize: '2rem', margin: '0', color: '#3498db' }}>0</p>
          </div>
          
          <div style={{ 
            background: 'white', 
            padding: '1.5rem', 
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3>Pending Issues</h3>
            <p style={{ fontSize: '2rem', margin: '0', color: '#e74c3c' }}>0</p>
          </div>
          
          <div style={{ 
            background: 'white', 
            padding: '1.5rem', 
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3>Available Rooms</h3>
            <p style={{ fontSize: '2rem', margin: '0', color: '#27ae60' }}>0</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3>Quick Actions</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button 
              onClick={() => navigate('/report-issue')}
              style={{ 
                background: '#3498db', 
                color: 'white', 
                border: 'none', 
                padding: '0.75rem 1.5rem', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              Report Issue
            </button>
            <button 
              onClick={() => navigate('/issues')}
              style={{ 
                background: '#9b59b6', 
                color: 'white', 
                border: 'none', 
                padding: '0.75rem 1.5rem', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              View All Issues
            </button>
            <button 
              onClick={() => navigate('/dashboard')}
              style={{ 
                background: '#95a5a6', 
                color: 'white', 
                border: 'none', 
                padding: '0.75rem 1.5rem', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              General Dashboard
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CaretakerDashboard;

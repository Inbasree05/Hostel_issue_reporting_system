import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getFilteredIssues, getGlobalHostels } from '../services/dataManager';
import { issueService } from '../services/api';
import NotificationBell from '../components/NotificationBell';

const Dashboard = () => {
  const { user, logout, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalIssues: 0,
    pendingIssues: 0,
    inProgressIssues: 0,
    resolvedIssues: 0,
    totalHostels: 0
  });

  useEffect(() => {
    const loadStats = async () => {
      if (!user) return;

      try {
        let response;
        if (user.role === 'admin' || user.role === 'caretaker') {
          // Admins see all, caretakers filtered by hostelId (handled by backend)
          response = await issueService.getAllIssues();
        } else {
          // Students only see their own
          response = await issueService.getMyIssues();
        }

        const issues = response.data.issues || [];

        const newStats = {
          totalIssues: issues.length,
          pendingIssues: issues.filter(i => i.status === 'pending').length,
          inProgressIssues: issues.filter(i => i.status === 'in-progress').length,
          resolvedIssues: issues.filter(i => i.status === 'resolved').length,
          totalHostels: user.role === 'admin' ? (await getGlobalHostels()).length : 1
        };

        setStats(newStats);
      } catch (error) {
        console.error('Failed to load real stats:', error);
        // Only trigger demo mode if explicitly a demo user
        if (user.id?.startsWith('demo-')) {
          const issues = getFilteredIssues(user.role, user.id, user.hostelId);
          setStats({
            totalIssues: issues.length,
            pendingIssues: issues.filter(i => i.status === 'pending').length,
            inProgressIssues: issues.filter(i => i.status === 'in-progress').length,
            resolvedIssues: issues.filter(i => i.status === 'resolved').length,
            totalHostels: user.role === 'admin' ? 3 : 1
          });
        }
      }
    };

    loadStats();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  if (!user) {
    return <div className="error-container">Please login to continue</div>;
  }

  return (
    <div className="premium-wrapper fade-in">
      <header className="premium-header">
        <div>
          <h1>HostelHub</h1>
          <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontWeight: 500 }}>
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal | <span style={{ opacity: 0.8 }}>Logged in as {user.name}</span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <NotificationBell />
          <button onClick={handleLogout} className="premium-logout-btn">
            Sign Out
          </button>
        </div>
      </header>

      <main>
        <div className="dashboard-content">
          {user.role === 'admin' && <AdminDashboard user={user} stats={stats} navigate={navigate} />}
          {user.role === 'caretaker' && <CaretakerDashboard user={user} stats={stats} navigate={navigate} />}
          {user.role === 'student' && <StudentDashboard user={user} stats={stats} navigate={navigate} />}
        </div>
      </main>
    </div>
  );
};

const AdminDashboard = ({ user, stats, navigate }) => (
  <div className="fade-in">
    <h2 style={{ marginBottom: '30px', fontSize: '1.8rem', fontWeight: 700 }}>Overview</h2>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px', marginBottom: '40px' }}>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--primary)' }}>
        <div className="stat-label">Total Requests</div>
        <div className="stat-value">{stats.totalIssues}</div>
      </div>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--danger)' }}>
        <div className="stat-label">Pending Issues</div>
        <div className="stat-value">{stats.pendingIssues}</div>
      </div>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--accent)' }}>
        <div className="stat-label">Active Hostels</div>
        <div className="stat-value">{stats.totalHostels}</div>
      </div>
    </div>

    <div className="card-premium">
      <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Quick Actions</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
        <button className="btn-premium btn-premium-primary" onClick={() => navigate('/admin-management')}>Management Console</button>
        <button className="btn-premium btn-premium-primary" style={{ background: 'var(--accent)' }} onClick={() => navigate('/rooms')}>Room Allocation</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#6366f1' }} onClick={() => navigate('/announcements')}>Notice Board</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#10b981' }} onClick={() => navigate('/maintenance')}>Maintenance Calendar</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#f59e0b' }} onClick={() => navigate('/analytics')}>Performance Analytics</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#ec4899' }} onClick={() => navigate('/requests')}>Approvals Hub</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#06b6d4' }} onClick={() => navigate('/mess')}>Mess Console</button>
        <button className="btn-premium btn-premium-secondary" onClick={() => navigate('/issues')}>Operational Overview</button>
      </div>
    </div>
  </div>
);

const CaretakerDashboard = ({ user, stats, navigate }) => (
  <div className="fade-in">
    <div style={{ marginBottom: '30px' }}>
      <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 700 }}>Warden Console</h2>
      {user.hostel && (
        <p style={{ margin: '5px 0 0 0', color: 'var(--text-muted)', fontWeight: 600 }}>HOSTEL: {user.hostel.name}</p>
      )}
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px', marginBottom: '40px' }}>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--primary)' }}>
        <div className="stat-label">Service Requests</div>
        <div className="stat-value">{stats.totalIssues}</div>
      </div>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--danger)' }}>
        <div className="stat-label">Awaiting Verification</div>
        <div className="stat-value">{stats.pendingIssues}</div>
      </div>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--success)' }}>
        <div className="stat-label">Resolved Monthly</div>
        <div className="stat-value">{stats.resolvedIssues}</div>
      </div>
    </div>

    <div className="card-premium">
      <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Hostel Management</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
        <button className="btn-premium btn-premium-primary" onClick={() => navigate('/caretaker-dashboard')}>Detailed Management</button>
        <button className="btn-premium btn-premium-primary" style={{ background: 'var(--accent)' }} onClick={() => navigate('/rooms')}>Room Allocation</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#6366f1' }} onClick={() => navigate('/announcements')}>Notice Board</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#10b981' }} onClick={() => navigate('/maintenance')}>Maintenance Calendar</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#f59e0b' }} onClick={() => navigate('/analytics')}>Performance Analytics</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#ec4899' }} onClick={() => navigate('/requests')}>Approvals Hub</button>
        <button className="btn-premium btn-premium-primary" style={{ background: '#06b6d4' }} onClick={() => navigate('/mess')}>Mess Console</button>
        <button className="btn-premium btn-premium-secondary" onClick={() => navigate('/issues')}>Request History</button>
      </div>
    </div>
  </div>
);

const StudentDashboard = ({ user, stats, navigate }) => (
  <div className="fade-in">
    <div style={{ marginBottom: '30px' }}>
      <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 700 }}>Student Portal</h2>
      {user.hostel && (
        <p style={{ margin: '5px 0 0 0', color: 'var(--text-muted)', fontWeight: 600 }}>RESIDENT AT: {user.hostel.name}</p>
      )}
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px', marginBottom: '40px' }}>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--accent)' }}>
        <div className="stat-label">My Total Reports</div>
        <div className="stat-value">{stats.totalIssues}</div>
      </div>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--danger)' }}>
        <div className="stat-label">Awaiting Resolution</div>
        <div className="stat-value">{stats.pendingIssues + stats.inProgressIssues}</div>
      </div>
      <div className="stat-card-premium" style={{ borderLeftColor: 'var(--success)' }}>
        <div className="stat-label">Resolved Issues</div>
        <div className="stat-value">{stats.resolvedIssues}</div>
      </div>
    </div>

    <div className="card-premium" style={{ marginBottom: '30px' }}>
      <h3 style={{ marginTop: 0, marginBottom: '25px', fontSize: '1.4rem', fontWeight: 700 }}>Accommodation & Notices</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '25px' }}>
        {/* Room Details */}
        <div style={{ padding: '25px', background: '#f8fafc', borderRadius: '15px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
            <div style={{ fontSize: '1.5rem' }}>🏠</div>
            <h4 style={{ margin: 0, color: '#1e293b' }}>Residency Status</h4>
          </div>
          {user.roomNumber ? (
            <div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>{user.roomNumber}</div>
              <div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.9rem', marginBottom: '10px' }}>UNIT ID: {user.id || 'N/A'}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <span style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <b>Hostel:</b> {user.hostel?.name || 'Assigned Block'}
                </span>
                <span style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <b>Status:</b> <span className="badge-premium status-resolved" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>ALLOCATED</span>
                </span>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <p style={{ color: '#94a3b8', fontStyle: 'italic', margin: 0 }}>Allocation Pending</p>
              <button onClick={() => navigate('/report-issue')} className="btn-premium btn-premium-secondary" style={{ marginTop: '10px', padding: '8px 15px', fontSize: '0.8rem' }}>Enquire Status</button>
            </div>
          )}
        </div>

        {/* Announcements Preview */}
        <div style={{ padding: '25px', background: '#fffbeb', borderRadius: '15px', border: '1px solid #fde68a' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ fontSize: '1.5rem' }}>📢</div>
              <h4 style={{ margin: 0, color: '#92400e' }}>Latest Notices</h4>
            </div>
            <button onClick={() => navigate('/announcements')} style={{ background: 'none', border: 'none', color: '#b45309', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>VIEW ALL</button>
          </div>
          <StudentAnnouncements user={user} />
        </div>
      </div>
    </div>

    <div className="card-premium">
      <h3 style={{ marginTop: 0, marginBottom: '25px', fontSize: '1.4rem', fontWeight: 700 }}>Assistance & Support</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px' }}>
        <div onClick={() => navigate('/report-issue')} style={{ cursor: 'pointer', padding: '30px', background: 'linear-gradient(135deg, #f0f4ff 0%, #e0e7ff 100%)', borderRadius: '15px', border: '1px solid #c7d2fe', transition: 'transform 0.2s' }}>
          <div style={{ fontSize: '2rem', marginBottom: '15px' }}>📝</div>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--primary)' }}>Report an Issue</h4>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#4338ca' }}>Facing a problem? Submit a report for quick resolution.</p>
        </div>

        <div onClick={() => navigate('/issues')} style={{ cursor: 'pointer', padding: '30px', background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)', borderRadius: '15px', border: '1px solid #fbcfe8', transition: 'transform 0.2s' }}>
          <div style={{ fontSize: '2rem', marginBottom: '15px' }}>📊</div>
          <h4 style={{ margin: '0 0 10px 0', color: '#9d174d' }}>My Reports</h4>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#be185d' }}>Track the status of your reported issues in real-time.</p>
        </div>

        <div onClick={() => navigate('/requests')} style={{ cursor: 'pointer', padding: '30px', background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', borderRadius: '15px', border: '1px solid #a7f3d0', transition: 'transform 0.2s' }}>
          <div style={{ fontSize: '2rem', marginBottom: '15px' }}>📜</div>
          <h4 style={{ margin: '0 0 10px 0', color: '#065f46' }}>Leave & Room Change</h4>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#047857' }}>Apply for leave or request a room movement.</p>
        </div>

        <div onClick={() => navigate('/mess')} style={{ cursor: 'pointer', padding: '30px', background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)', borderRadius: '15px', border: '1px solid #fed7aa', transition: 'transform 0.2s' }}>
          <div style={{ fontSize: '2rem', marginBottom: '15px' }}>🍴</div>
          <h4 style={{ margin: '0 0 10px 0', color: '#9a3412' }}>Mess & Menu</h4>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#c2410c' }}>Check this week's menu and share meal feedback.</p>
        </div>
      </div>
    </div>
  </div>
);

const StudentAnnouncements = ({ user }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const { announcementService } = require('../services/api');
        const hId = typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId;
        const res = await announcementService.getAnnouncements(hId);
        setAnnouncements(res.data.announcements?.slice(0, 2) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, [user]);

  if (loading) return <div style={{ fontSize: '0.8rem', color: '#b45309' }}>Loading notices...</div>;
  if (announcements.length === 0) return <div style={{ fontSize: '0.8rem', color: '#b45309' }}>No active notices</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {announcements.map(ann => (
        <div key={ann._id} style={{ padding: '10px', background: 'rgba(255,255,255,0.5)', borderRadius: '8px' }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#92400e' }}>{ann.title}</div>
          <div style={{ fontSize: '0.75rem', color: '#b45309', opacity: 0.8 }}>{new Date(ann.createdAt).toLocaleDateString()}</div>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;

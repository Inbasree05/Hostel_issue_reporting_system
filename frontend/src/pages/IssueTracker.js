import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getFilteredIssues, addComment, updateIssueStatus, subscribeToDataChanges, fetchIssues } from '../services/dataManager';
import { issueService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Search, MessageSquare } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

const IssueTracker = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [comment, setComment] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  useEffect(() => {
    const loadIssues = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const data = await fetchIssues(user.role, user.id, user.hostelId);
        setIssues(data);
        setFilteredIssues(data);
      } catch (err) {
        setError('Failed to fetch issues');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadIssues();

    // Data manager subscription for local changes
    const unsubscribeData = subscribeToDataChanges((updatedIssues) => {
      setIssues(updatedIssues);
      let updated = getFilteredIssues(updatedIssues, {
        search: searchTerm,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        startDate: dateFilter.start,
        endDate: dateFilter.end
      });
      setFilteredIssues(updated);
    });

    // Socket.io listeners for real-time server updates
    const handleNewComment = ({ issueId, comment }) => {
      setIssues(prev => prev.map(issue => {
        if (issue._id === issueId) {
          const commentExists = issue.comments?.some(c => c._id === comment._id || (c.text === comment.text && c.createdAt === comment.createdAt));
          if (!commentExists) {
            return { ...issue, comments: [...(issue.comments || []), comment] };
          }
        }
        return issue;
      }));
    };

    const handleStatusUpdated = ({ issueId, status }) => {
      setIssues(prev => prev.map(issue =>
        issue._id === issueId ? { ...issue, status } : issue
      ));
    };

    const socket = require('../services/socket').default;
    socket.on('new_comment', handleNewComment);
    socket.on('status_updated', handleStatusUpdated);

    return () => {
      unsubscribeData();
      socket.off('new_comment', handleNewComment);
      socket.off('status_updated', handleStatusUpdated);
    };
  }, [user, searchTerm, statusFilter, priorityFilter, categoryFilter, dateFilter]);

  // Effect to join issue room when one is selected
  useEffect(() => {
    if (selectedIssue?._id) {
      const { joinIssueRoom } = require('../services/socket');
      joinIssueRoom(selectedIssue._id);
    }
  }, [selectedIssue]);

  const handleAddComment = async (issueId) => {
    if (!comment.trim()) return;
    const success = await addComment(issueId, comment);
    if (success) {
      setComment('');
    } else {
      setError('Failed to add comment');
    }
  };

  const handleUpdateStatus = async (issueId, newStatus) => {
    const success = await updateIssueStatus(issueId, newStatus);
    if (!success) {
      setError('Failed to update issue status');
    }
  };

  const handleScheduleMaintenance = async (issueId) => {
    if (!scheduleDate) return alert('Please select a date');

    try {
      await issueService.scheduleIssue(issueId, { scheduledDate: scheduleDate });
      setScheduleDate('');
      alert('Maintenance scheduled successfully');
      const data = await fetchIssues(user.role, user.id, user.hostelId);
      setIssues(data);
    } catch (err) {
      alert('Error scheduling maintenance');
    }
  };

  if (loading) return <div className="loading">Loading issues...</div>;

  return (
    <div className="premium-wrapper fade-in">
      <header className="premium-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div className="logo-icon">H</div>
          <div>
            <h1 style={{ margin: 0 }}>Issue Tracker</h1>
            <p style={{ margin: 0, opacity: 0.8 }}>Manage and monitor hostel maintenance</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <NotificationBell />
          <button onClick={logout} className="premium-logout-btn">Sign Out</button>
        </div>
      </header>

      <main style={{ padding: '30px' }}>
        {error && <div className="alert-error" style={{ marginBottom: '20px', padding: '15px', borderRadius: '10px', background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca' }}>{error}</div>}

        <div className="card-premium" style={{ marginBottom: '30px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', alignItems: 'end' }}>
            {/* Filter UI */}
          </div>
        </div>

        {(() => {
          // Keep selectedIssue in sync with real-time updates from issues list
          const currentSelectedIssue = selectedIssue ? issues.find(i => i._id === selectedIssue._id) : null;
          if (currentSelectedIssue && JSON.stringify(currentSelectedIssue) !== JSON.stringify(selectedIssue)) {
            setSelectedIssue(currentSelectedIssue);
          }
        })()}

        <div className="card-premium" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="premium-table">
            <thead>
              <tr>
                <th>ISSUE DETAILS</th>
                <th>CATEGORY</th>
                <th>PRIORITY</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '50px' }}>No issues found matching your filters.</td>
                </tr>
              ) : (
                filteredIssues.map((issue) => (
                  <tr key={issue._id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>{issue.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>ID: {issue._id.slice(-8).toUpperCase()}</div>
                    </td>
                    <td>
                      <span style={{ textTransform: 'capitalize' }}>{issue.category}</span>
                    </td>
                    <td>
                      <span className={`priority-pill ${issue.priority}`}>
                        {issue.priority}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569' }}>
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Created</div>
                    </td>
                    <td>
                      <span className={`badge-premium status-${issue.status}`} style={{ textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 800 }}>
                        {issue.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn-premium btn-premium-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => setSelectedIssue(issue)}>
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {selectedIssue && (
        <div className="modal-overlay" onClick={() => setSelectedIssue(null)}>
          <div className="modal-content card-premium" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
              <div>
                <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '1.5rem' }}>Issue Details</h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: '#6c757d' }}>
                  {selectedIssue.category} - {selectedIssue.title}
                </p>
              </div>
              <button
                className="btn-premium btn-premium-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => setSelectedIssue(null)}
              >
                Close
              </button>
            </div>

            <div style={{ background: '#f8f9fa', padding: '10px', borderRadius: '5px', marginBottom: '20px', fontSize: '0.8rem' }}>
              <strong>Debug Info:</strong><br />
              Issue ID: {selectedIssue._id}<br />
              Comments Count: {selectedIssue.comments ? selectedIssue.comments.length : 'No comments array'}<br />
              Comments Data: {JSON.stringify(selectedIssue.comments, null, 2)}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
              <div>
                <h4 className="stat-label">DESCRIPTION</h4>
                <p style={{ color: '#475569', lineHeight: 1.6 }}>{selectedIssue.description}</p>
                <h4 className="stat-label">ATTACHMENTS</h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {selectedIssue.images && selectedIssue.images.map((img, idx) => (
                    <a key={idx} href={img} target="_blank" rel="noopener noreferrer">
                      <img src={img} alt={`Issue attachment ${idx + 1}`} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px', border: '2px solid #fff', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                    </a>
                  ))}
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '25px', borderRadius: '15px' }}>
                <h4 className="stat-label">ADMIN ACTIONS</h4>

                <div style={{ marginBottom: '25px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '10px' }}>UPDATE STATUS</label>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {['pending', 'assigned', 'resolved'].map(status => (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(selectedIssue._id, status)}
                        className={`btn-premium ${selectedIssue.status === status ? 'btn-premium-primary' : 'btn-premium-secondary'}`}
                        style={{ padding: '8px 15px', fontSize: '0.8rem', textTransform: 'capitalize' }}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {['admin', 'caretaker'].includes(user?.role) && (
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '10px' }}>SCHEDULE MAINTENANCE</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="datetime-local"
                        className="premium-input"
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                      />
                      <button className="btn-premium btn-premium-primary" onClick={() => handleScheduleMaintenance(selectedIssue._id)}>
                        Schedule
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={{ borderTop: '2px dashed #e2e8f0', paddingTop: '30px' }}>
              <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MessageSquare size={22} color="var(--primary)" />
                Communication Logs
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px' }}>
                {selectedIssue.comments && selectedIssue.comments.length > 0 ? (
                  selectedIssue.comments.map((c, idx) => {
                    const currentUserId = user.id || user._id;
                    const commentUserId = typeof c.userId === 'object' ? c.userId._id : c.userId;
                    const isOwnMessage = String(commentUserId) === String(currentUserId);

                    return (
                      <div key={idx} style={{
                        alignSelf: isOwnMessage ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                        background: isOwnMessage ? 'var(--primary)' : '#f1f5f9',
                        color: isOwnMessage ? 'white' : '#1e293b',
                        padding: '15px 20px',
                        borderRadius: isOwnMessage ? '20px 20px 0 20px' : '20px 20px 20px 0',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                      }}>
                        <div style={{ fontSize: '0.75rem', opacity: 0.8, marginBottom: '5px' }}>
                          {typeof c.userId === 'object' ? c.userId.name : (isOwnMessage ? user.name : 'User')} • {new Date(c.createdAt).toLocaleTimeString()}
                        </div>
                        <div>{c.text}</div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ textAlign: 'center', color: '#94a3b8', padding: '30px' }}>No comments yet. Start the conversation.</div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '15px' }}>
                <input
                  type="text"
                  className="premium-input"
                  placeholder="Type a message or update note..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleAddComment(selectedIssue._id)}
                />
                <button className="btn-premium btn-premium-primary" onClick={() => handleAddComment(selectedIssue._id)}>
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueTracker;

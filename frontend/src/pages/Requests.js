import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { requestService } from '../services/api';
import { Calendar, Home, CheckCircle, XCircle, Clock, ChevronRight, Plus } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

const Requests = () => {
    const { user } = useContext(AuthContext);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [reqType, setReqType] = useState('leave');
    const [formData, setFormData] = useState({
        fromDate: '',
        toDate: '',
        reason: '',
        preferredRoom: ''
    });

    const [activeTab, setActiveTab] = useState('pending');

    useEffect(() => {
        loadRequests();
    }, [user]);

    const loadRequests = async () => {
        try {
            setLoading(true);
            let res;
            if (user.role === 'student') {
                res = await requestService.getMyRequests();
            } else {
                res = await requestService.getHostelRequests({ hostelId: user.hostelId });
            }
            setRequests(res.data.requests || []);
        } catch (err) {
            console.error('Failed to load requests:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await requestService.createRequest({ ...formData, type: reqType });
            alert('Request submitted successfully!');
            setShowModal(false);
            loadRequests();
            setFormData({ fromDate: '', toDate: '', reason: '', preferredRoom: '' });
        } catch (err) {
            alert('Failed to submit request');
        }
    };

    const handleStatusUpdate = async (id, status) => {
        const remark = prompt('Enter a remark (optional):');
        try {
            await requestService.updateRequestStatus(id, { status, remark });
            alert(`Request ${status} successfully`);
            loadRequests();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'approved': return { bg: '#f0fdf4', color: '#166534', icon: <CheckCircle size={14} /> };
            case 'rejected': return { bg: '#fef2f2', color: '#991b1b', icon: <XCircle size={14} /> };
            default: return { bg: '#fffbeb', color: '#92400e', icon: <Clock size={14} /> };
        }
    };

    return (
        <div className="premium-wrapper fade-in">
            <header className="premium-header">
                <div>
                    <h1>Special Requests</h1>
                    <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontWeight: 500 }}>
                        Management for Leave & Room Change Requests
                    </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <NotificationBell />
                    {user.role === 'student' && (
                        <button className="btn-premium btn-primary-p" onClick={() => setShowModal(true)}>
                            <Plus size={18} style={{ marginRight: '8px' }} /> New Request
                        </button>
                    )}
                </div>
            </header>

            <main style={{ padding: '30px' }}>
                {user.role !== 'student' && (
                    <div className="tab-nav" style={{ marginBottom: '25px' }}>
                        {['pending', 'approved', 'rejected'].map(tab => (
                            <button
                                key={tab}
                                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab)}
                                style={{ textTransform: 'capitalize' }}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>Loading requests...</div>
                ) : (
                    <div className="table-container-premium">
                        <table className="table-premium">
                            <thead>
                                <tr>
                                    {user.role !== 'student' && <th>Student</th>}
                                    <th>Type</th>
                                    <th>Details</th>
                                    <th>Status</th>
                                    <th>Applied On</th>
                                    {user.role !== 'student' && <th>Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {requests
                                    .filter(r => user.role === 'student' || r.status === activeTab)
                                    .map(req => {
                                        const style = getStatusStyle(req.status);
                                        return (
                                            <tr key={req._id}>
                                                {user.role !== 'student' && (
                                                    <td>
                                                        <div style={{ fontWeight: 600 }}>{req.studentId?.name || 'Unknown'}</div>
                                                        <div style={{ fontSize: '0.75rem', color: '#666' }}>{req.studentId?.roomNumber || 'No Room'}</div>
                                                    </td>
                                                )}
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                                                        {req.type === 'leave' ? <Calendar size={16} color="#4361ee" /> : <Home size={16} color="#7209b7" />}
                                                        {req.type === 'leave' ? 'Leave' : 'Room Change'}
                                                    </div>
                                                </td>
                                                <td>
                                                    {req.type === 'leave' ? (
                                                        <div style={{ fontSize: '0.85rem' }}>
                                                            <strong>{new Date(req.fromDate).toLocaleDateString()}</strong> to <strong>{new Date(req.toDate).toLocaleDateString()}</strong>
                                                            <div style={{ color: '#666', marginTop: '4px' }}>{req.reason}</div>
                                                        </div>
                                                    ) : (
                                                        <div style={{ fontSize: '0.85rem' }}>
                                                            Preferred: <span style={{ fontWeight: 600, color: '#4361ee' }}>{req.preferredRoom}</span>
                                                            <div style={{ color: '#666', marginTop: '4px' }}>Reason: {req.reason}</div>
                                                        </div>
                                                    )}
                                                </td>
                                                <td>
                                                    <span style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: style.bg,
                                                        color: style.color,
                                                        padding: '4px 12px',
                                                        borderRadius: '20px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 700,
                                                        textTransform: 'uppercase'
                                                    }}>
                                                        {style.icon} {req.status}
                                                    </span>
                                                    {req.caretakerRemark && (
                                                        <div style={{ fontSize: '0.7rem', color: '#718096', marginTop: '4px' }}>
                                                            💬 {req.caretakerRemark}
                                                        </div>
                                                    )}
                                                </td>
                                                <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                                                {user.role !== 'student' && (
                                                    <td>
                                                        {req.status === 'pending' ? (
                                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                                <button onClick={() => handleStatusUpdate(req._id, 'approved')} className="btn-premium" style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' }}>Approve</button>
                                                                <button onClick={() => handleStatusUpdate(req._id, 'rejected')} className="btn-premium" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>Reject</button>
                                                            </div>
                                                        ) : (
                                                            <span style={{ color: '#999', fontSize: '0.75rem' }}>Decision Made</span>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                {requests.length === 0 && (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#666' }}>No requests found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            {/* New Request Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '500px' }}>
                        <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Plus size={24} /> New Request
                        </h2>
                        <div className="tab-nav" style={{ marginBottom: '20px' }}>
                            <button className={`tab-btn ${reqType === 'leave' ? 'active' : ''}`} onClick={() => setReqType('leave')}>Leave</button>
                            <button className={`tab-btn ${reqType === 'room-change' ? 'active' : ''}`} onClick={() => setReqType('room-change')}>Room Change</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {reqType === 'leave' ? (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div className="form-group">
                                        <label>From Date</label>
                                        <input type="date" className="input-premium" required value={formData.fromDate} onChange={e => setFormData({ ...formData, fromDate: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label>To Date</label>
                                        <input type="date" className="input-premium" required value={formData.toDate} onChange={e => setFormData({ ...formData, toDate: e.target.value })} />
                                    </div>
                                </div>
                            ) : (
                                <div className="form-group">
                                    <label>Preferred Room/Type</label>
                                    <input type="text" className="input-premium" placeholder="e.g., Room 204 or Single Room" required value={formData.preferredRoom} onChange={e => setFormData({ ...formData, preferredRoom: e.target.value })} />
                                </div>
                            )}

                            <div className="form-group" style={{ marginTop: '15px' }}>
                                <label>Reason</label>
                                <textarea className="input-premium" rows="3" placeholder="Tell us why..." required value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })}></textarea>
                            </div>

                            <div style={{ display: 'flex', gap: '15px', marginTop: '25px' }}>
                                <button type="submit" className="btn-premium btn-primary-p" style={{ flex: 1 }}>Submit Request</button>
                                <button type="button" className="btn-premium" style={{ background: '#eee' }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn 0.3s; }
        .modal-content { background: white; padding: 30px; borderRadius: 20px; width: 90%; animation: slideUp 0.3s; }
        .form-group label { display: block; fontSize: 0.85rem; fontWeight: 600; marginBottom: 8px; color: #444; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
        </div>
    );
};

export default Requests;

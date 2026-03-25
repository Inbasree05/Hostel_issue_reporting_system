import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { addGlobalIssue } from '../services/dataManager';
import NotificationBell from '../components/NotificationBell';

const ReportIssue = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('maintenance');
  const [priority, setPriority] = useState('medium');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!user || !user.hostelId) {
        setError('You must be assigned to a hostel to report issues');
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('hostelId', user.hostelId);
      formData.append('reportedBy', user.id || user._id);

      images.forEach((image) => {
        formData.append('images', image);
      });

      // addGlobalIssue handles both API call and local state/notification
      await addGlobalIssue(formData);

      setSuccess('Issue reported successfully!');
      setTitle('');
      setDescription('');
      setCategory('maintenance');
      setPriority('medium');
      setImages([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Error reporting issue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-wrapper fade-in">
      <header className="premium-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>←</button>
          <div>
            <h1 style={{ fontSize: '1.5rem' }}>New Request</h1>
            <p style={{ margin: 0, opacity: 0.8, fontSize: '0.9rem' }}>Report a problem or request assistance</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <NotificationBell />
          <button onClick={() => { logout(); navigate('/login'); }} className="premium-logout-btn">Sign Out</button>
        </div>
      </header>

      <div className="card-premium" style={{ maxWidth: '800px', margin: '40px auto', padding: '50px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🛠</div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, color: 'var(--primary)' }}>Submit Service Request</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '10px', fontWeight: 500 }}>
            Describe the issue clearly for a faster resolution from our maintenance team
          </p>
        </div>

        {error && (
          <div style={{ padding: '15px 20px', background: '#fff5f5', border: '1px solid #feb2b2', color: '#c53030', borderRadius: '12px', marginBottom: '30px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>❌</span> {error}
          </div>
        )}
        {success && (
          <div style={{ padding: '15px 20px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '12px', marginBottom: '30px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>✅</span> {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-premium">
          <div style={{ marginBottom: '30px' }}>
            <label className="stat-label" style={{ display: 'block', marginBottom: '10px' }}>ISSUE TITLE</label>
            <input
              className="input-premium"
              type="text"
              placeholder="e.g., Water leakage in Room 204 bathroom"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ fontSize: '1.1rem', fontWeight: 600 }}
            />
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label className="stat-label" style={{ display: 'block', marginBottom: '10px' }}>ELABORATE THE PROBLEM</label>
            <textarea
              className="input-premium"
              placeholder="Please provide as much detail as possible to help our technicians understand the situation..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows="6"
              style={{ resize: 'none', lineHeight: '1.6' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
            <div>
              <label className="stat-label" style={{ display: 'block', marginBottom: '10px' }}>SERVICE CATEGORY</label>
              <select className="input-premium" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="maintenance">General Maintenance</option>
                <option value="cleanliness">Sanitation & Cleanliness</option>
                <option value="safety">Security & Safety</option>
                <option value="utilities">Electricity / Water / Internet</option>
                <option value="other">Miscellaneous</option>
              </select>
            </div>

            <div>
              <label className="stat-label" style={{ display: 'block', marginBottom: '10px' }}>URGENCY LEVEL</label>
              <select className="input-premium" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low (Routine Check)</option>
                <option value="medium">Medium (Standard Priority)</option>
                <option value="high">High (Immediate Attention Needed)</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '40px' }}>
            <label className="stat-label" style={{ display: 'block', marginBottom: '10px' }}>VISUAL DOCUMENTATION (OPTIONAL)</label>
            <div style={{ position: 'relative', overflow: 'hidden' }}>
              <input
                id="images"
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                style={{ position: 'absolute', opacity: 0, inset: 0, cursor: 'pointer', zIndex: 2 }}
              />
              <div style={{ background: '#f8fafc', border: '2px dashed #cbd5e1', borderRadius: '15px', padding: '30px', textAlign: 'center', transition: 'border-color 0.2s' }}>
                <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '10px' }}>📸</span>
                <span style={{ fontWeight: 600, color: '#64748b' }}>Click or drag to upload photos</span>
                <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>Max 5 images. JPG, PNG supported.</p>
              </div>
            </div>
            {images.length > 0 && (
              <div style={{ marginTop: '15px', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📎</span> {images.length} file(s) selected: {images.map(f => f.name).join(', ')}
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-premium btn-premium-primary" style={{ width: '100%', padding: '18px', fontSize: '1.1rem', letterSpacing: '0.5px' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                <span className="spin" style={{ display: 'inline-block', width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }}></span>
                TRANSMITTING DATA...
              </span>
            ) : 'SUBMIT REQUEST'}
          </button>
        </form>
      </div>

      <div style={{ textAlign: 'center', marginTop: '40px', paddingBottom: '50px' }}>
        <button onClick={() => window.history.back()} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', margin: '0 auto' }}>
          <span>←</span> RETURN TO PORTAL
        </button>
      </div>
    </div>
  );
};

export default ReportIssue;

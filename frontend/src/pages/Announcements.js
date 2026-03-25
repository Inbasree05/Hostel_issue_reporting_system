import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { announcementService } from '../services/api';
import { Megaphone, Calendar, Trash2, Plus, X, Image as ImageIcon } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

const Announcements = () => {
    const { user, logout } = useContext(AuthContext);
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('general');
    const [images, setImages] = useState([]);

    useEffect(() => {
        loadAnnouncements();
    }, [user]);

    const loadAnnouncements = async () => {
        try {
            const hostelId = typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId;
            const response = await announcementService.getAnnouncements(hostelId);
            setAnnouncements(response.data.announcements || []);
        } catch (err) {
            console.error('Error loading announcements:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('category', category);
        if (user.role === 'caretaker') {
            formData.append('hostelId', typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId);
        }

        images.forEach(img => {
            formData.append('images', img);
        });

        try {
            await announcementService.createAnnouncement(formData);
            setShowModal(false);
            setTitle('');
            setContent('');
            setCategory('general');
            setImages([]);
            loadAnnouncements();
        } catch (err) {
            alert('Error creating announcement');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this announcement?')) return;
        try {
            await announcementService.deleteAnnouncement(id);
            loadAnnouncements();
        } catch (err) {
            alert('Error deleting announcement');
        }
    };

    if (loading) return <div className="loading">Loading Announcements...</div>;

    return (
        <div className="premium-wrapper fade-in">
            <header className="premium-header">
                <div>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <Megaphone /> Notice Board
                    </h1>
                    <p style={{ margin: 0, opacity: 0.8 }}>Official updates and university broadcasts</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {(user.role === 'admin' || user.role === 'caretaker') && (
                        <button className="btn-premium btn-premium-primary" onClick={() => setShowModal(true)}>
                            <Plus size={18} /> New Notice
                        </button>
                    )}
                    <NotificationBell />
                    <button onClick={logout} className="premium-logout-btn">Sign Out</button>
                </div>
            </header>

            <main style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
                {announcements.length === 0 ? (
                    <div className="card-premium" style={{ textAlign: 'center', padding: '100px 0' }}>
                        <Megaphone size={60} style={{ color: '#cbd5e1', marginBottom: '20px' }} />
                        <h3 style={{ color: '#64748b' }}>No announcements yet</h3>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                        {announcements.map(ann => (
                            <div key={ann._id} className="card-premium fade-in" style={{ borderLeft: `6px solid ${ann.category === 'urgent' ? '#ef4444' : 'var(--primary)'}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                    <div>
                                        <span className={`badge-premium status-${ann.category}`} style={{ fontSize: '0.7rem', marginBottom: '10px', display: 'inline-block' }}>
                                            {ann.category.toUpperCase()}
                                        </span>
                                        <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>{ann.title}</h2>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
                                            {new Date(ann.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>By {ann.author?.name || 'Admin'}</div>
                                    </div>
                                </div>

                                <p style={{ fontSize: '1.1rem', lineHeight: '1.7', color: '#334155', whiteSpace: 'pre-wrap' }}>{ann.content}</p>

                                {ann.images && ann.images.length > 0 && (
                                    <div style={{ display: 'flex', gap: '15px', marginTop: '20px', overflowX: 'auto', paddingBottom: '10px' }}>
                                        {ann.images.map((img, idx) => (
                                            <img key={idx} src={img} alt="Announcement" style={{ height: '200px', borderRadius: '12px', objectFit: 'cover', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                        ))}
                                    </div>
                                )}

                                {user.role === 'admin' && (
                                    <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '1px solid #f1f5f9', textAlign: 'right' }}>
                                        <button onClick={() => handleDelete(ann._id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', marginLeft: 'auto' }}>
                                            <Trash2 size={16} /> Remove Notice
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* New Announcement Modal */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
                    <div className="card-premium shadow-2xl" style={{ width: '100%', maxWidth: '600px', position: 'relative' }}>
                        <button onClick={() => setShowModal(false)} style={{ position: 'absolute', right: '20px', top: '20px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>

                        <h2 style={{ marginBottom: '30px' }}>Create New Notice</h2>

                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '20px' }}>
                                <label className="stat-label">TITLE</label>
                                <input className="input-premium" value={title} onChange={e => setTitle(e.target.value)} required placeholder="Broad headline..." />
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label className="stat-label">CATEGORY</label>
                                <select className="input-premium" value={category} onChange={e => setCategory(e.target.value)}>
                                    <option value="general">General Update</option>
                                    <option value="urgent">Urgent / Warning</option>
                                    <option value="event">Campus Event</option>
                                    <option value="maintenance">Facility Maintenance</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label className="stat-label">CONTENT</label>
                                <textarea className="input-premium" value={content} onChange={e => setContent(e.target.value)} required rows="6" style={{ resize: 'none' }} placeholder="Detail your message here..." />
                            </div>

                            <div style={{ marginBottom: '30px' }}>
                                <label className="stat-label">ATTACHMENTS</label>
                                <div style={{ border: '2px dashed #e2e8f0', borderRadius: '15px', padding: '30px', textAlign: 'center', cursor: 'pointer', position: 'relative' }}>
                                    <ImageIcon size={30} color="var(--primary)" style={{ marginBottom: '10px' }} />
                                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Click to upload images (Max 3)</p>
                                    <input type="file" multiple accept="image/*" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={e => setImages(Array.from(e.target.files).slice(0, 3))} />
                                </div>
                                {images.length > 0 && <p style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>{images.length} files selected</p>}
                            </div>

                            <button type="submit" className="btn-premium btn-premium-primary" style={{ width: '100%', padding: '15px' }}>Broadcast Announcement</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Announcements;

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { messService, hostelService } from '../services/api';
import { Utensils, Star, TrendingUp, Edit3, Save, MessageCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import NotificationBell from '../components/NotificationBell';

const MessManagement = () => {
    const { user } = useContext(AuthContext);
    const [menu, setMenu] = useState({});
    const [feedback, setFeedback] = useState({ rating: 5, comment: '', mealType: 'lunch' });
    const [analytics, setAnalytics] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [hostels, setHostels] = useState([]);
    const [selectedHostel, setSelectedHostel] = useState(user.hostelId || '');

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const meals = ['breakfast', 'lunch', 'snacks', 'dinner'];

    useEffect(() => {
        if (user.role === 'admin') {
            fetchHostels();
        }
    }, [user]);

    useEffect(() => {
        if (selectedHostel || user.hostelId) {
            loadData();
        }
    }, [selectedHostel, user]);

    const fetchHostels = async () => {
        try {
            const res = await hostelService.getAllHostels();
            const hostelsData = res.data.hostels || res.data;
            setHostels(hostelsData);
            if (hostelsData.length > 0 && !selectedHostel) {
                setSelectedHostel(hostelsData[0]._id);
            }
        } catch (err) {
            console.error('Failed to fetch hostels:', err);
        }
    };

    const loadData = async () => {
        try {
            const targetHostelId = selectedHostel || user.hostelId;
            if (!targetHostelId) return;

            setLoading(true);
            const menuRes = await messService.getMenu(targetHostelId);
            setMenu(menuRes.data.menu?.weekMenu || {});

            if (user.role !== 'student') {
                const analyticsRes = await messService.getAnalytics({ hostelId: targetHostelId });
                setAnalytics(analyticsRes.data.stats);
            }
        } catch (err) {
            console.error('Failed to load mess data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleMenuChange = (day, meal, value) => {
        setMenu(prev => ({
            ...prev,
            [day]: { ...prev[day], [meal]: value }
        }));
    };

    const saveMenu = async () => {
        try {
            const targetHostelId = selectedHostel || user.hostelId;
            if (!targetHostelId) {
                alert('No hostel selected');
                return;
            }
            await messService.updateMenu({ hostelId: targetHostelId, weekMenu: menu });
            alert('Menu updated successfully!');
            setIsEditing(false);
        } catch (err) {
            alert('Failed to update menu');
        }
    };

    const submitFeedback = async (e) => {
        e.preventDefault();
        try {
            await messService.submitFeedback(feedback);
            alert('Feedback submitted! Thank you.');
            setFeedback({ rating: 5, comment: '', mealType: 'lunch' });
        } catch (err) {
            alert('Failed to submit feedback');
        }
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    return (
        <div className="premium-wrapper fade-in">
            <header className="premium-header">
                <div>
                    <h1>Mess Management</h1>
                    <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontWeight: 500 }}>
                        Weekly Menu & Quality Feedback Hub
                    </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {user.role === 'admin' && (
                        <select 
                            className="input-premium" 
                            style={{ width: '250px', margin: 0 }}
                            value={selectedHostel}
                            onChange={(e) => setSelectedHostel(e.target.value)}
                        >
                            <option value="">Select Hostel</option>
                            {hostels.map(h => (
                                <option key={h._id} value={h._id}>{h.name}</option>
                            ))}
                        </select>
                    )}
                    <NotificationBell />
                    {(user.role === 'admin' || user.role === 'caretaker') && (
                        <button className="btn-premium btn-primary-p" onClick={() => isEditing ? saveMenu() : setIsEditing(true)}>
                            {isEditing ? <><Save size={18} style={{ marginRight: '8px' }} /> Save Menu</> : <><Edit3 size={18} style={{ marginRight: '8px' }} /> Edit Menu</>}
                        </button>
                    )}
                </div>
            </header>

            <main style={{ padding: '30px', display: 'grid', gridTemplateColumns: user.role === 'student' ? '1fr 350px' : '1fr', gap: '30px' }}>

                {/* Menu Section */}
                <section className="card-premium" style={{ overflowX: 'auto' }}>
                    <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Utensils color="var(--primary)" /> Weekly Menu
                    </h2>
                    <table className="table-premium">
                        <thead>
                            <tr>
                                <th>Day</th>
                                <th>Breakfast</th>
                                <th>Lunch</th>
                                <th>Snacks</th>
                                <th>Dinner</th>
                            </tr>
                        </thead>
                        <tbody>
                            {days.map(day => (
                                <tr key={day}>
                                    <td style={{ fontWeight: 700, color: 'var(--primary)', width: '120px' }}>{day}</td>
                                    {meals.map(meal => (
                                        <td key={meal}>
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    className="input-premium"
                                                    style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                                                    value={menu[day]?.[meal] || ''}
                                                    onChange={(e) => handleMenuChange(day, meal, e.target.value)}
                                                />
                                            ) : (
                                                <div style={{ fontSize: '0.9rem' }}>{menu[day]?.[meal] || '--'}</div>
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* Right Sidebar for Students (Feedback) */}
                {user.role === 'student' && (
                    <aside>
                        <section className="card-premium">
                            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Star color="#ffb703" fill="#ffb703" /> Rate Today's Meal
                            </h3>
                            <form onSubmit={submitFeedback}>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Meal Type</label>
                                    <select
                                        className="input-premium"
                                        value={feedback.mealType}
                                        onChange={e => setFeedback({ ...feedback, mealType: e.target.value })}
                                    >
                                        <option value="breakfast">Breakfast</option>
                                        <option value="lunch">Lunch</option>
                                        <option value="snacks">Snacks</option>
                                        <option value="dinner">Dinner</option>
                                    </select>
                                </div>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Rating (1-5)</label>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        {[1, 2, 3, 4, 5].map(num => (
                                            <button
                                                key={num}
                                                type="button"
                                                onClick={() => setFeedback({ ...feedback, rating: num })}
                                                style={{
                                                    flex: 1,
                                                    padding: '8px',
                                                    borderRadius: '8px',
                                                    border: '1px solid #ddd',
                                                    background: feedback.rating >= num ? '#ffb703' : '#fff',
                                                    color: feedback.rating >= num ? '#fff' : '#444',
                                                    fontWeight: 700
                                                }}
                                            >
                                                {num}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '5px' }}>Comments</label>
                                    <textarea
                                        className="input-premium"
                                        rows="3"
                                        placeholder="Tell us about the quality..."
                                        value={feedback.comment}
                                        onChange={e => setFeedback({ ...feedback, comment: e.target.value })}
                                    ></textarea>
                                </div>
                                <button type="submit" className="btn-premium btn-primary-p" style={{ width: '100%' }}>Submit Feedback</button>
                            </form>
                        </section>
                    </aside>
                )}

                {/* Analytics for Caretakers */}
                {user.role !== 'student' && analytics && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <section className="card-premium">
                            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <TrendingUp color="var(--secondary)" /> Feedback Volume
                            </h3>
                            <div style={{ height: '300px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={[
                                                { name: 'Breakfast', value: analytics.mealStats.breakfast },
                                                { name: 'Lunch', value: analytics.mealStats.lunch },
                                                { name: 'Snacks', value: analytics.mealStats.snacks },
                                                { name: 'Dinner', value: analytics.mealStats.dinner },
                                            ]}
                                            cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                                        >
                                            {meals.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </section>

                        <section className="card-premium">
                            <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <MessageCircle color="var(--primary)" /> Average Satisfaction
                            </h3>
                            <div style={{ textAlign: 'center', padding: '40px' }}>
                                <div style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--primary)' }}>
                                    {analytics.averageRating.toFixed(1)}
                                </div>
                                <div style={{ fontSize: '1.2rem', color: '#666', fontWeight: 500 }}>Overall Star Rating</div>
                                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '5px' }}>
                                    {[1, 2, 3, 4, 5].map(s => <Star key={s} fill={s <= Math.round(analytics.averageRating) ? "#ffb703" : "none"} color="#ffb703" />)}
                                </div>
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MessManagement;

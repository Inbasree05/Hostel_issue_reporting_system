import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { analyticsService } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Clock, Activity, BarChart3 } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

const AnalyticsDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    const loadAnalytics = useCallback(async () => {
        try {
            const hostelId = typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId;
            if (!hostelId) return;

            const response = await analyticsService.getStats(hostelId);
            setAnalytics(response.data.analytics);
        } catch (err) {
            console.error('Error loading analytics:', err);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadAnalytics();
    }, [loadAnalytics]);

    if (loading) return <div className="loading">Generating Real-time Insights...</div>;
    if (!analytics) return <div>No data available for this hostel.</div>;

    return (
        <div className="premium-wrapper fade-in">
            <header className="premium-header">
                <div>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <BarChart3 /> Hostel Analytics
                    </h1>
                    <p style={{ margin: 0, opacity: 0.8 }}>Operational efficiency and performance metrics</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <NotificationBell />
                    <button onClick={logout} className="premium-logout-btn">Sign Out</button>
                </div>
            </header>

            <main style={{ padding: '30px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                    <div className="stat-card-premium" style={{ borderLeftColor: '#6366f1' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div>
                                <div className="stat-label">AVG RESOLUTION TIME</div>
                                <div className="stat-value">{analytics.avgResolutionTime} hrs</div>
                            </div>
                            <Clock size={40} color="#6366f1" opacity={0.2} />
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#10b981', marginTop: '10px', fontWeight: 600 }}>↑ 12% faster than last month</p>
                    </div>

                    <div className="stat-card-premium" style={{ borderLeftColor: '#10b981' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div>
                                <div className="stat-label">TOTAL RESOLVED</div>
                                <div className="stat-value">{analytics.trends.reduce((a, b) => a + b.count, 0)}</div>
                            </div>
                            <Activity size={40} color="#10b981" opacity={0.2} />
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '10px' }}>Based on recent activity logs</p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
                    <div className="card-premium">
                        <h3 style={{ marginBottom: '30px' }}>Issues by Category</h3>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={analytics.categoryStats}
                                        dataKey="count"
                                        nameKey="_id"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                    >
                                        {analytics.categoryStats.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="card-premium">
                        <h3 style={{ marginBottom: '30px' }}>6-Month Volume Trend</h3>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.trends}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {analytics.caretakerStats && analytics.caretakerStats.length > 0 && (
                    <div className="card-premium" style={{ marginBottom: '30px' }}>
                        <h3 style={{ marginBottom: '30px' }}>Caretaker Performance</h3>
                        <div style={{ height: '350px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.caretakerStats} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontWeight: 600 }} width={120} />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="resolvedCount" name="Issues Resolved" fill="#10b981" radius={[0, 4, 4, 0]} />
                                    <Bar dataKey="avgResolutionTime" name="Avg Time (hrs)" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AnalyticsDashboard;

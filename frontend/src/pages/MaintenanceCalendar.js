import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { issueService } from '../services/api';
import { Calendar as CalendarIcon, Clock, CheckCircle, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import NotificationBell from '../components/NotificationBell';

const MaintenanceCalendar = () => {
    const { user, logout } = useContext(AuthContext);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [scheduledIssues, setScheduledIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(null);

    useEffect(() => {
        loadScheduledIssues();
    }, [user]);

    const loadScheduledIssues = async () => {
        try {
            const response = await issueService.getAllIssues();
            const issues = (response.data.issues || []).filter(i => i.scheduledDate);
            setScheduledIssues(issues);
        } catch (err) {
            console.error('Error loading scheduled issues:', err);
        } finally {
            setLoading(false);
        }
    };

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const daysInMonth = eachDayOfInterval({
        start: startOfWeek(startOfMonth(currentMonth)),
        end: endOfWeek(endOfMonth(currentMonth))
    });

    const getIssuesForDate = (date) => {
        return scheduledIssues.filter(issue => isSameDay(new Date(issue.scheduledDate), date));
    };

    if (loading) return <div className="loading">Initializing Calendar...</div>;

    return (
        <div className="premium-wrapper fade-in">
            <header className="premium-header">
                <div>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <CalendarIcon /> Maintenance Schedule
                    </h1>
                    <p style={{ margin: 0, opacity: 0.8 }}>Facility repair timelines and planned operations</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <NotificationBell />
                    <button onClick={logout} className="premium-logout-btn">Sign Out</button>
                </div>
            </header>

            <main style={{ padding: '30px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px' }}>

                    {/* Calendar Grid */}
                    <div className="card-premium" style={{ padding: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                            <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: 800 }}>{format(currentMonth, 'MMMM yyyy')}</h2>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button onClick={prevMonth} className="btn-premium" style={{ padding: '10px' }}><ChevronLeft size={20} /></button>
                                <button onClick={nextMonth} className="btn-premium" style={{ padding: '10px' }}><ChevronRight size={20} /></button>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', background: '#e2e8f0', border: '1px solid #e2e8f0', borderRadius: '15px', overflow: 'hidden' }}>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <div key={day} style={{ background: '#f8fafc', padding: '15px', textAlign: 'center', fontSize: '0.8rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>{day}</div>
                            ))}
                            {daysInMonth.map((day, idx) => {
                                const dateIssues = getIssuesForDate(day);
                                const isCurrentMonth = isSameMonth(day, currentMonth);
                                const isToday = isSameDay(day, new Date());

                                return (
                                    <div
                                        key={idx}
                                        onClick={() => setSelectedDate(day)}
                                        style={{
                                            minHeight: '120px',
                                            background: 'white',
                                            padding: '10px',
                                            position: 'relative',
                                            cursor: 'pointer',
                                            opacity: isCurrentMonth ? 1 : 0.3
                                        }}
                                    >
                                        <div style={{
                                            fontWeight: 800,
                                            fontSize: '0.9rem',
                                            color: isToday ? 'var(--primary)' : '#1e293b',
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            width: '30px',
                                            height: '30px',
                                            borderRadius: '50%',
                                            background: isToday ? '#eff6ff' : 'transparent',
                                            marginBottom: '10px'
                                        }}>
                                            {format(day, 'd')}
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            {dateIssues.slice(0, 3).map(issue => (
                                                <div key={issue._id} style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', background: 'var(--primary)', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600 }}>
                                                    {issue.title}
                                                </div>
                                            ))}
                                            {dateIssues.length > 3 && (
                                                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textAlign: 'center', marginTop: '4px' }}>
                                                    +{dateIssues.length - 3} more
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Schedule Details Sidebar */}
                    <div>
                        <div className="card-premium" style={{ position: 'sticky', top: '30px' }}>
                            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Clock size={20} color="var(--primary)" />
                                {selectedDate ? format(selectedDate, 'MMM do, yyyy') : 'Select a date'}
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {selectedDate ? (
                                    getIssuesForDate(selectedDate).length === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#94a3b8', padding: '40px 0' }}>No maintenance scheduled</p>
                                    ) : (
                                        getIssuesForDate(selectedDate).map(issue => (
                                            <div key={issue._id} style={{ padding: '15px', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                                                <div className={`badge-premium status-${issue.status}`} style={{ fontSize: '0.65rem', marginBottom: '8px' }}>{issue.status.toUpperCase()}</div>
                                                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b', marginBottom: '5px' }}>{issue.title}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '10px' }}>{issue.category.toUpperCase()}</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 800 }}>
                                                    <Clock size={12} /> Priority: {issue.priority.toUpperCase()}
                                                </div>
                                            </div>
                                        ))
                                    )
                                ) : (
                                    <p style={{ textAlign: 'center', color: '#94a3b8', padding: '40px 0' }}>Choose a date to view activities</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default MaintenanceCalendar;

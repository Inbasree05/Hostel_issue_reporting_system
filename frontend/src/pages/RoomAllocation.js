import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { roomService, userService } from '../services/api';
import { Home, Users, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

const RoomAllocation = () => {
    const { user, logout } = useContext(AuthContext);
    const [rooms, setRooms] = useState([]);
    const [unassignedStudents, setUnassignedStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, [user]);

    const loadData = async () => {
        if (!user || (!user.hostelId && user.role !== 'admin')) return;

        setLoading(true);
        try {
            const hostelId = typeof user.hostelId === 'object' ? user.hostelId._id : user.hostelId;

            const roomsResponse = await roomService.getRoomsByHostel(hostelId);
            setRooms(roomsResponse.data.rooms || []);

            const usersResponse = await userService.getStudents(hostelId);
            const students = (usersResponse.data.students || []).filter(u => !u.roomNumber);
            setUnassignedStudents(students);
        } catch (err) {
            console.error('Error loading room data:', err);
            setError('Failed to load room allocation data');
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (studentId, roomId) => {
        try {
            await roomService.assignStudentToRoom({ studentId, roomId });
            loadData();
            alert('Student assigned successfully');
        } catch (err) {
            alert(err.response?.data?.message || 'Error assigning student');
        }
    };

    const handleRemove = async (studentId, roomId) => {
        if (!window.confirm('Are you sure you want to remove this student from the room?')) return;
        try {
            await roomService.removeStudentFromRoom({ studentId, roomId });
            loadData();
        } catch (err) {
            alert('Error removing student');
        }
    };

    if (loading) return <div className="loading">Initializing Room Data...</div>;

    return (
        <div className="premium-wrapper fade-in">
            <header className="premium-header">
                <div>
                    <h1>Room Allocation</h1>
                    <p style={{ margin: '5px 0 0 0', opacity: 0.8 }}>Manage accommodation and living space occupancy</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <NotificationBell />
                    <button onClick={logout} className="premium-logout-btn">Sign Out</button>
                </div>
            </header>

            <main style={{ padding: '30px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '30px' }}>

                    {/* Rooms Grid */}
                    <div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                            {rooms.map(room => (
                                <div key={room._id} className="card-premium" style={{ borderTop: `4px solid ${room.status === 'full' ? '#ef4444' : '#10b981'}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                                        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{room.roomNumber}</h3>
                                        <span className={`badge-premium status-${room.status}`} style={{ fontSize: '0.7rem' }}>
                                            {room.status.toUpperCase()}
                                        </span>
                                    </div>

                                    <div style={{ marginBottom: '15px' }}>
                                        <div className="stat-label">CAPACITY</div>
                                        <div style={{ fontWeight: 700, color: '#475569' }}>{room.students.length} / {room.capacity} Students</div>
                                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', marginTop: '8px', overflow: 'hidden' }}>
                                            <div style={{ width: `${(room.students.length / room.capacity) * 100}%`, height: '100%', background: room.status === 'full' ? '#ef4444' : '#10b981' }}></div>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '20px' }}>
                                        <div className="stat-label">RESIDENTS</div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                                            {room.students.length > 0 ? room.students.map(student => (
                                                <div key={student._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px' }}>
                                                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{student.name}</span>
                                                    <button onClick={() => handleRemove(student._id, room._id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            )) : (
                                                <div style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>No students assigned</div>
                                            )}
                                        </div>
                                    </div>

                                    {room.students.length < room.capacity && (
                                        <button
                                            className="btn-premium btn-premium-primary"
                                            style={{ width: '100%', padding: '10px' }}
                                            onClick={() => setSelectedRoom(room)}
                                        >
                                            Assign Student
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sidebar - Unassigned Students */}
                    <div>
                        <div className="card-premium">
                            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem' }}>Available Students</h3>
                            {unassignedStudents.length === 0 ? (
                                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '20px' }}>All students assigned</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {unassignedStudents.map(student => (
                                        <div key={student._id} style={{ padding: '15px', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{student.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{student.rollNumber || 'No Roll #'}</div>
                                            <div style={{ marginTop: '10px', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700 }}>{student.course}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Assignment Modal */}
            {selectedRoom && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="card-premium" style={{ width: '400px', padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px' }}>Assign to Room {selectedRoom.roomNumber}</h3>
                        <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {unassignedStudents.length > 0 ? unassignedStudents.map(student => (
                                <button
                                    key={student._id}
                                    onClick={() => {
                                        handleAssign(student._id, selectedRoom._id);
                                        setSelectedRoom(null);
                                    }}
                                    style={{ textAlign: 'left', padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}
                                >
                                    <div style={{ fontWeight: 700 }}>{student.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{student.course}</div>
                                </button>
                            )) : <p>No available students</p>}
                        </div>
                        <button
                            className="btn-premium"
                            style={{ width: '100%', marginTop: '20px', background: '#f1f5f9' }}
                            onClick={() => setSelectedRoom(null)}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoomAllocation;

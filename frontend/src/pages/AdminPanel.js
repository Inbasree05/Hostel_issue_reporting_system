import React from 'react';

const AdminPanel = () => {
  return (
    <div className="admin-panel">
      <h2>Admin Control Panel</h2>
      <div className="admin-grid">
        <section className="admin-section">
          <h3>📋 Hostels Management</h3>
          <button className="admin-btn">Create Hostel</button>
          <button className="admin-btn">View All Hostels</button>
          <button className="admin-btn">Manage Caretakers</button>
        </section>

        <section className="admin-section">
          <h3>👥 Users Management</h3>
          <button className="admin-btn">Create User</button>
          <button className="admin-btn">View All Users</button>
          <button className="admin-btn">Manage Roles</button>
        </section>

        <section className="admin-section">
          <h3>🔧 Issues Management</h3>
          <button className="admin-btn">View All Issues</button>
          <button className="admin-btn">Filter Issues</button>
          <button className="admin-btn">Generate Reports</button>
        </section>

        <section className="admin-section">
          <h3>📊 Analytics</h3>
          <button className="admin-btn">Dashboard Stats</button>
          <button className="admin-btn">Issue Statistics</button>
          <button className="admin-btn">System Reports</button>
        </section>
      </div>
    </div>
  );
};

export default AdminPanel;

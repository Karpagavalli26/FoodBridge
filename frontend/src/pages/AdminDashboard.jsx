import React, { useState, useEffect } from 'react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const [users, setUsers] = useState([]);
  const [donationLogs, setDonationLogs] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/donations/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setDonationLogs(data.donations);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
      fetchLogs();
    }
  }, [token]);

  const handleVerifyNGO = async (ngoId) => {
    setMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify-ngo/${ngoId}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: `NGO "${data.user.name}" verified successfully!` });
        fetchUsers();
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      console.error(err);
      setMsg({ type: 'error', text: 'Error verifying NGO profile.' });
    }
  };

  const pendingNGOs = users.filter((u) => u.role === 'receiver' && !u.isVerifiedNGO);
  const activeNGOs = users.filter((u) => u.role === 'receiver' && u.isVerifiedNGO);
  const activeDonors = users.filter((u) => u.role === 'donor');

  return (
    <div className="container fade-in" style={{ padding: '40px 0' }}>
      <h2 style={{ fontSize: '32px', marginBottom: '8px' }}>Security Admin Dashboard</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
        Manage platform registration reviews, NGO credentials, and audit active donation cycles.
      </p>

      {msg.text && (
        <div style={{
          background: msg.type === 'success' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(211, 47, 47, 0.1)',
          color: msg.type === 'success' ? '#2e7d32' : '#d32f2f',
          padding: '16px',
          borderRadius: '8px',
          fontSize: '14px',
          marginBottom: '32px',
          borderLeft: `4px solid ${msg.type === 'success' ? '#2e7d32' : '#d32f2f'}`
        }}>
          {msg.text}
        </div>
      )}

      {/* Grid of aggregate summaries */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
        <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
          <h4>Active Donors</h4>
          <div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--primary)', marginTop: '8px' }}>
            {activeDonors.length}
          </div>
        </div>
        <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
          <h4>Verified NGOs</h4>
          <div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--accent-blue)', marginTop: '8px' }}>
            {activeNGOs.length}
          </div>
        </div>
        <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
          <h4>NGO Approvals Pending</h4>
          <div style={{ fontSize: '36px', fontWeight: '800', color: pendingNGOs.length > 0 ? 'var(--secondary)' : 'var(--text-muted)', marginTop: '8px' }}>
            {pendingNGOs.length}
          </div>
        </div>
      </div>

      {/* Pending Reviews Table */}
      <div className="glass-card" style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📋 NGO Verification Queue
        </h3>
        {pendingNGOs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>
            No pending NGO verifications. Excellent job!
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>NGO Organization Name</th>
                  <th>Contact Email</th>
                  <th>Phone Number</th>
                  <th>Physical Address</th>
                  <th>Registration Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingNGOs.map((ngo) => (
                  <tr key={ngo._id}>
                    <td style={{ fontWeight: 'bold' }}>{ngo.name}</td>
                    <td>{ngo.email}</td>
                    <td>{ngo.phone}</td>
                    <td>{ngo.address}</td>
                    <td>
                      <span className="status-badge" style={{ background: 'rgba(255, 152, 0, 0.15)', color: '#ef6c00' }}>
                        Pending Approval
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleVerifyNGO(ngo._id)}
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        Approve & Verify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Donation logs Audit Trails */}
      <div className="glass-card">
        <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>
          📜 Platform Donation Transactions Log (Audit Trail)
        </h3>
        {donationLogs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>No transactions recorded in database.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Donation ID</th>
                  <th>Food Item</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Donor</th>
                  <th>NGO Receiver</th>
                  <th>AI Score</th>
                  <th>Created Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {donationLogs.map((log) => (
                  <tr key={log._id}>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log._id}</td>
                    <td style={{ fontWeight: 'bold' }}>{log.foodName}</td>
                    <td>{log.category.toUpperCase()}</td>
                    <td>{log.quantity}</td>
                    <td>{log.donor?.name || 'N/A'}</td>
                    <td>{log.receiver ? log.receiver.name : 'Unclaimed'}</td>
                    <td>
                      <span className="status-badge" style={{ background: 'rgba(27, 94, 32, 0.1)', color: 'var(--primary)' }}>
                        {log.aiAnalysis?.priorityScore}/100
                      </span>
                    </td>
                    <td>{new Date(log.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge status-${log.status}`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

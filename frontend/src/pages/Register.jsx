import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState('donor');
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('37.7749'); // Default San Francisco coordinates
  const [lng, setLng] = useState('-122.4194');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam && ['donor', 'receiver'].includes(roleParam)) {
      setRole(roleParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !email || !password || !phone || !address || !lat || !lng) {
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    const userData = {
      name,
      email,
      password,
      role,
      phone,
      address,
      coordinates: [parseFloat(lng), parseFloat(lat)]
    };

    const res = await register(userData);
    if (res.success) {
      navigate(`/dashboard/${role}`);
    } else {
      setError(res.message || 'Error occurred during registration.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-container fade-in">
      <div className="glass-card">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>Create Account</h2>
          
          <div className="auth-selector" style={{ marginTop: '16px' }}>
            <button
              type="button"
              className={`auth-selector-btn ${role === 'donor' ? 'active' : ''}`}
              onClick={() => setRole('donor')}
            >
              Food Donor
            </button>
            <button
              type="button"
              className={`auth-selector-btn ${role === 'receiver' ? 'active' : ''}`}
              onClick={() => setRole('receiver')}
            >
              NGO / Shelter
            </button>
            <button
              type="button"
              className={`auth-selector-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => setRole('admin')}
            >
              System Admin
            </button>
          </div>

          {error && (
            <div style={{ background: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f', padding: '12px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', borderLeft: '4px solid #d32f2f' }}>
              ⚠️ {error}
            </div>
          )}

          {role === 'receiver' && (
            <div style={{ background: 'rgba(2, 136, 209, 0.1)', color: '#0288d1', padding: '12px', borderRadius: '8px', fontSize: '12px', marginBottom: '20px', borderLeft: '4px solid #0288d1' }}>
              💡 Note: NGO accounts are verified by administrators. You will be able to claim food listings once approved.
            </div>
          )}

          <div className="form-group">
            <label>{role === 'donor' ? 'Business/Donor Name' : role === 'admin' ? 'Admin Full Name' : 'NGO/Receiver Name'}</label>
            <input
              type="text"
              placeholder="e.g. Green Cafe or Shelter Hope"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="e.g. partner@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="text"
              placeholder="e.g. +1 (555) 123-4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label>Full Physical Address</label>
            <input
              type="text"
              placeholder="e.g. 123 Valencia St, San Francisco, CA"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="form-input"
              required
            />
          </div>

          {/* Coordinates Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Latitude (Y-coord)</label>
              <input
                type="number"
                step="any"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="form-input"
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Longitude (X-coord)</label>
              <input
                type="number"
                step="any"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="form-input"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13.5px', color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Sign In</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      // Re-fetch profile logic handles rehydration, so wait brief moment and read local state
      // Decode user role to redirect
      try {
        const token = localStorage.getItem('token');
        const decoded = JSON.parse(atob(token.split('.')[1]));
        
        // Fetch fresh details from API
        const profileRes = await fetch('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const profileData = await profileRes.json();
        
        if (profileData.success) {
          const userRole = profileData.user.role;
          navigate(`/dashboard/${userRole}`);
        } else {
          setError('Error logging in, profile rehydration failed.');
        }
      } catch (err) {
        console.error('Error decoding profile:', err);
        navigate('/');
      }
    } else {
      setError(res.message || 'Invalid credentials.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-container fade-in">
      <div className="glass-card">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>Sign In</h2>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>
            Welcome back! Access your FoodBridge account.
          </p>

          {error && (
            <div style={{ background: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f', padding: '12px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', borderLeft: '4px solid #d32f2f' }}>
              ⚠️ {error}
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="e.g. cafe@green.com"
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

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '16px' }} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13.5px', color: 'var(--text-muted)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Register Here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

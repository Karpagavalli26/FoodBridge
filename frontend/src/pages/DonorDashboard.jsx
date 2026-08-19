import React, { useState, useEffect } from 'react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

export default function DonorDashboard() {
  const { user, token } = useAuth();
  
  // Form fields
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('cooked');
  const [quantity, setQuantity] = useState('');
  const [prepTime, setPrepTime] = useState('');
  const [expiryTime, setExpiryTime] = useState('');
  const [address, setAddress] = useState(user?.address || '');
  const [imageFile, setImageFile] = useState(null);
  const [notes, setNotes] = useState('');
  
  // Dashboard states
  const [listings, setListings] = useState([]);
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const fetchListings = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/donations/my-donations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setListings(data.donations);
      }
    } catch (err) {
      console.error('Error fetching listings:', err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchListings();
    }
  }, [token]);

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleUpdateStatus = async (donationId, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/donations/${donationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: `Donation status updated to ${status}!` });
        fetchListings();
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      console.error(err);
      setMsg({ type: 'error', text: 'Error updating status.' });
    }
  };

  const handleDownloadPDF = async (donationId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/donations/${donationId}/pdf`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `foodbridge_receipt_${donationId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        alert('Could not download PDF. Check authorization details.');
      }
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    setAiResult(null);
    setLoading(true);

    if (!foodName || !quantity || !prepTime || !expiryTime || !address) {
      setMsg({ type: 'error', text: 'Please fill out all required fields.' });
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('foodName', foodName);
      formData.append('category', category);
      formData.append('quantity', quantity);
      formData.append('preparationTime', prepTime);
      formData.append('expiryTime', expiryTime);
      formData.append('address', address);
      formData.append('notes', notes);
      
      // Auto-grab coordinates from the user profile location state
      const coordinates = user?.location?.coordinates || [-122.4194, 37.7749];
      formData.append('coordinates', JSON.stringify(coordinates));

      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await fetch(`${API_BASE_URL}/donations`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'Donation successfully published & broadcast to nearby NGOs!' });
        setAiResult(data.donation.aiAnalysis);
        
        // Reset form inputs
        setFoodName('');
        setQuantity('');
        setPrepTime('');
        setExpiryTime('');
        setNotes('');
        setImageFile(null);
        document.getElementById('imageInput').value = '';
        
        fetchListings();
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      console.error('Submit error:', err);
      setMsg({ type: 'error', text: 'Server connection error.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 0' }}>
      <h2 style={{ fontSize: '32px', marginBottom: '8px' }}>Donor Portal</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
        Welcome back, <strong>{user?.name}</strong>. List excess food to feed local families.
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
          {msg.type === 'success' ? '✓' : '⚠️'} {msg.text}
        </div>
      )}

      <div className="donation-form-wrapper" style={{ marginBottom: '60px' }}>
        {/* Donation Form */}
        <div className="glass-card">
          <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>List New Donation</h3>
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            
            <div className="form-group">
              <label>Food Item Name</label>
              <input
                type="text"
                placeholder="e.g. Vegetarian Pasta Platter"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-select"
                >
                  <option value="cooked">Prepared/Cooked</option>
                  <option value="raw">Raw Produce</option>
                  <option value="bakery">Bakery / Bread</option>
                  <option value="dairy">Dairy Products</option>
                  <option value="canned">Canned / Packaged</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Quantity / Volume</label>
                <input
                  type="text"
                  placeholder="e.g. 15 meals or 10 kg"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Preparation Time</label>
                <input
                  type="datetime-local"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Estimated Expiry Time</label>
                <input
                  type="datetime-local"
                  value={expiryTime}
                  onChange={(e) => setExpiryTime(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Pickup Location Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Food Image Upload</label>
              <input
                type="file"
                id="imageInput"
                onChange={handleFileChange}
                accept="image/*"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Additional Notes / Allergens</label>
              <textarea
                placeholder="e.g. Contains nuts, pack in insulated boxes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                className="form-textarea"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} disabled={loading}>
              {loading ? 'Analyzing Food with AI...' : 'Submit Donation'}
            </button>
          </form>
        </div>

        {/* AI Analysis Visual Panel */}
        <div>
          {aiResult ? (
            <div className="ai-drawer fade-in">
              <div className="ai-header">
                <span style={{ fontSize: '24px' }}>🤖</span>
                <h3 style={{ margin: 0 }}>FoodBridge AI Analysis Result</h3>
              </div>

              <div className="ai-score-ring">
                {aiResult.priorityScore}
                <div style={{ fontSize: '10px', fontWeight: 'normal', color: 'var(--text-muted)', position: 'absolute', marginTop: '40px' }}>Priority Rank</div>
              </div>

              <div className="ai-metrics-grid">
                <div className="ai-metric-card">
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Estimated Freshness</div>
                  <div className="ai-metric-val" style={{ color: 'var(--primary)' }}>{aiResult.freshnessEstimation}%</div>
                </div>
                <div className="ai-metric-card">
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Urgency Level</div>
                  <div className="ai-metric-val" style={{ color: aiResult.urgency === 'critical' || aiResult.urgency === 'high' ? 'var(--secondary)' : 'var(--text-main)' }}>
                    {aiResult.urgency.toUpperCase()}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <strong style={{ fontSize: '13px' }}>Classification Match:</strong>
                <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>{aiResult.classification}</p>
              </div>

              <div>
                <strong style={{ fontSize: '13px' }}>AI Recommended Logistics:</strong>
                <ul style={{ paddingLeft: '20px', marginTop: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  {aiResult.recommendations.map((rec, idx) => (
                    <li key={idx} style={{ marginBottom: '6px' }}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{ borderStyle: 'dashed', textAlign: 'center', padding: '60px 24px', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>🤖</span>
              <h4>Waiting for Listing Submission</h4>
              <p style={{ fontSize: '13px', marginTop: '8px' }}>
                When you submit a donation, our AI-powered analyzer parses properties & estimates safety, freshness, and calculates priorities.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Historical listings */}
      <div className="glass-card">
        <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>My Donation Listings</h3>
        
        {listings.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>No historical donations listed yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>AI Score</th>
                  <th>Urgency</th>
                  <th>NGO Receiver</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 'bold' }}>{item.foodName}</td>
                    <td>{item.category.toUpperCase()}</td>
                    <td>{item.quantity}</td>
                    <td><span className="status-badge" style={{ background: 'rgba(27, 94, 32, 0.1)', color: 'var(--primary)' }}>{item.aiAnalysis.priorityScore}/100</span></td>
                    <td>
                      <span className="status-badge" style={{
                        background: item.aiAnalysis.urgency === 'critical' ? 'rgba(244, 67, 54, 0.15)' : 'rgba(255, 152, 0, 0.15)',
                        color: item.aiAnalysis.urgency === 'critical' ? '#d32f2f' : '#ef6c00'
                      }}>
                        {item.aiAnalysis.urgency}
                      </span>
                    </td>
                    <td>{item.receiver ? item.receiver.name : 'Awaiting Match'}</td>
                    <td>
                      <span className={`status-badge status-${item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {item.status === 'claimed' && (
                          <button
                            onClick={() => handleUpdateStatus(item._id, 'delivered')}
                            className="btn btn-primary"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                          >
                            Mark Delivered
                          </button>
                        )}
                        {['available', 'claimed'].includes(item.status) && (
                          <button
                            onClick={() => handleUpdateStatus(item._id, 'cancelled')}
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '11px', borderColor: '#d32f2f', color: '#d32f2f' }}
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadPDF(item._id)}
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          PDF Receipt
                        </button>
                      </div>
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

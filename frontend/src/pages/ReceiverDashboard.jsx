import React, { useState, useEffect, useRef } from 'react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker icons in Vite bundler
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function ReceiverDashboard() {
  const { user, token } = useAuth();
  
  // States
  const [donations, setDonations] = useState([]);
  const [claims, setClaims] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [maxDistance, setMaxDistance] = useState('15');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  
  // References
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  const fetchClaims = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/donations/my-claims`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setClaims(data.donations);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDonations = async () => {
    setLoading(true);
    try {
      // NGO center coords
      const [lng, lat] = user?.location?.coordinates || [-122.4194, 37.7749];
      let url = `${API_BASE_URL}/donations?lng=${lng}&lat=${lat}&maxDistanceKm=${maxDistance}`;
      if (category !== 'all') url += `&category=${category}`;
      if (search) url += `&search=${search}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setDonations(data.donations);
        updateMapMarkers(data.donations);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!user) return;
    const [centerLng, centerLat] = user?.location?.coordinates || [-122.4194, 37.7749];

    if (!mapInstanceRef.current && document.getElementById('leaflet-map')) {
      const map = L.map('leaflet-map').setView([centerLat, centerLng], 12);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      // Add marker for current NGO location
      L.marker([centerLat, centerLng], {
        icon: L.icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        })
      })
      .addTo(map)
      .bindPopup(`<strong>Your Location: ${user.name}</strong>`);

      mapInstanceRef.current = map;
      markersGroupRef.current = L.layerGroup().addTo(map);
    }

    fetchDonations();
    fetchClaims();

    return () => {
      // Clean up map on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [user]);

  // Handle updates when distance or filters change
  useEffect(() => {
    if (user) {
      fetchDonations();
    }
  }, [category, maxDistance]);

  const updateMapMarkers = (listings) => {
    if (!markersGroupRef.current) return;
    
    // Clear previous markers
    markersGroupRef.current.clearLayers();

    listings.forEach((item) => {
      const [lng, lat] = item.location.coordinates;
      const markerColor = item.aiAnalysis.urgency === 'critical' ? 'red' : item.aiAnalysis.urgency === 'high' ? 'orange' : 'gold';

      const customIcon = L.icon({
        iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${markerColor}.png`,
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      const popupContent = `
        <div style="font-family: sans-serif; font-size: 13px;">
          <h4 style="margin: 0 0 6px 0; color: #1b5e20;">${item.foodName}</h4>
          <strong>Qty:</strong> ${item.quantity}<br/>
          <strong>Urgency:</strong> ${item.aiAnalysis.urgency.toUpperCase()}<br/>
          <strong>Priority Rank:</strong> ${item.aiAnalysis.priorityScore}/100<br/>
          <strong>Address:</strong> ${item.pickupLocation.address}<br/>
          <button id="btn-claim-${item._id}" style="margin-top: 10px; background: #e65100; color: white; border: none; padding: 6px 12px; border-radius: 4px; font-weight: bold; cursor: pointer; width: 100%;">
            Claim Food
          </button>
        </div>
      `;

      const marker = L.marker([lat, lng], { icon: customIcon })
        .addTo(markersGroupRef.current)
        .bindPopup(popupContent);

      // Handle popup claim button action
      marker.on('popupopen', () => {
        const claimBtn = document.getElementById(`btn-claim-${item._id}`);
        if (claimBtn) {
          claimBtn.onclick = () => handleClaimDonation(item._id);
        }
      });
    });
  };

  const handleClaimDonation = async (donationId) => {
    setMsg({ type: '', text: '' });
    
    if (!user?.isVerifiedNGO) {
      setMsg({ type: 'error', text: 'NGO verification is currently pending admin review. You cannot claim food until verified.' });
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/donations/${donationId}/claim`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'Donation claimed successfully! Please coordinate pickup details.' });
        fetchDonations();
        fetchClaims();
        
        // Close map popups if open
        if (mapInstanceRef.current) {
          mapInstanceRef.current.closePopup();
        }
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      console.error(err);
      setMsg({ type: 'error', text: 'Connection error claiming food.' });
    }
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
        setMsg({ type: 'success', text: `Claim status set to ${status}!` });
        fetchClaims();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadPDF = async (donationId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/donations/${donationId}/pdf`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `claim_receipt_${donationId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error('PDF error:', err);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 0' }}>
      <h2 style={{ fontSize: '32px', marginBottom: '8px' }}>NGO / Receiver Portal</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
        Welcome back, NGO Partner: <strong>{user?.name}</strong>. Locate fresh excess food in your area.
      </p>

      {/* Warning if NGO not verified */}
      {user && !user.isVerifiedNGO && (
        <div style={{
          background: 'rgba(211, 47, 47, 0.1)',
          color: '#d32f2f',
          padding: '16px',
          borderRadius: '8px',
          fontSize: '14.5px',
          marginBottom: '32px',
          borderLeft: '5px solid #d32f2f',
          lineHeight: '1.6'
        }}>
          <strong>⚠️ Account Pending Verification:</strong> Your NGO profile registration is currently awaiting administrative approval. In compliance with safety regulations, you will be permitted to claim food listings only once verified.
        </div>
      )}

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

      {/* Interactive Proximity Map */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '40px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📍 Proximity Map (Nearby Available Food)
        </h3>
        <div className="map-outer">
          <div id="leaflet-map" style={{ width: '100%', height: '100%' }}></div>
        </div>
      </div>

      {/* Filters & Donations Grid */}
      <div className="glass-card" style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '20px', marginBottom: '24px' }}>Available Surplus Donations</h3>
        
        {/* Filter Controls Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '16px', marginBottom: '32px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Search Food Items</label>
            <input
              type="text"
              placeholder="e.g. Pasta, Salad, Bread..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-select"
            >
              <option value="all">All Categories</option>
              <option value="cooked">Prepared/Cooked</option>
              <option value="raw">Raw Produce</option>
              <option value="bakery">Bakery / Bread</option>
              <option value="dairy">Dairy Products</option>
              <option value="canned">Canned / Packaged</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Max Distance Proximity</label>
            <select
              value={maxDistance}
              onChange={(e) => setMaxDistance(e.target.value)}
              className="form-select"
            >
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="15">Within 15 km</option>
              <option value="25">Within 25 km</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Searching listings...</p>
        ) : donations.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>
            No available food listings found matching your proximity criteria.
          </p>
        ) : (
          <div className="donation-feed">
            {donations.map((item) => (
              <div key={item._id} className="donation-card">
                <div className="donation-card-img" style={{ backgroundImage: item.imageUrl.startsWith('http') ? `url(${item.imageUrl})` : `url(http://localhost:5000${item.imageUrl})` }}>
                  <span className="donation-priority-badge">
                    Rank: {item.aiAnalysis.priorityScore}
                  </span>
                </div>
                <div className="donation-card-body">
                  <div>
                    <span className={`status-badge status-${item.status}`} style={{ marginBottom: '8px' }}>
                      {item.category.toUpperCase()}
                    </span>
                    <h4 className="donation-card-title">{item.foodName}</h4>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      {item.notes}
                    </p>
                    <div className="donation-meta">
                      ⚖️ <strong>Qty:</strong> {item.quantity}
                    </div>
                    <div className="donation-meta">
                      🕒 <strong>Expiry:</strong> {new Date(item.expiryTime).toLocaleTimeString()}
                    </div>
                    <div className="donation-meta">
                      📍 <strong>Pickup:</strong> {item.pickupLocation.address}
                    </div>
                    <div className="donation-meta" style={{ color: 'var(--primary)' }}>
                      🛡️ <strong>AI Freshness:</strong> {item.aiAnalysis.freshnessEstimation}%
                    </div>
                  </div>

                  <div style={{ marginTop: '20px' }}>
                    <button
                      onClick={() => handleClaimDonation(item._id)}
                      className="btn btn-secondary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={user && !user.isVerifiedNGO}
                    >
                      {user && !user.isVerifiedNGO ? 'Awaiting Approval' : 'Claim Donation'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Claimed/Active orders tracking */}
      <div className="glass-card">
        <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>My Claimed Donations History</h3>
        
        {claims.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>You have not claimed any donations yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Donor Business</th>
                  <th>Quantity</th>
                  <th>Expiry Window</th>
                  <th>Pickup Address</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((claim) => (
                  <tr key={claim._id}>
                    <td style={{ fontWeight: 'bold' }}>{claim.foodName}</td>
                    <td>{claim.donor?.name}</td>
                    <td>{claim.quantity}</td>
                    <td>{new Date(claim.expiryTime).toLocaleString()}</td>
                    <td>{claim.pickupLocation.address}</td>
                    <td>
                      <span className={`status-badge status-${claim.status}`}>
                        {claim.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {claim.status === 'claimed' && (
                          <button
                            onClick={() => handleUpdateStatus(claim._id, 'delivered')}
                            className="btn btn-primary"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                          >
                            Mark Delivered
                          </button>
                        )}
                        <button
                          onClick={() => handleDownloadPDF(claim._id)}
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                        >
                          Invoice/Receipt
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

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../context/AuthContext';

export default function ImpactHub() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    mealsDistributed: 1540,
    foodWastePreventedKg: 616,
    beneficiariesServed: 12,
    co2SavedKg: 1540,
    waterSavedLiters: 616000
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/impact/stats`);
        const data = await res.json();
        if (data.success) {
          setStats(data.stats);
        }
      } catch (err) {
        console.warn('Failed to load stats:', err);
      }
    };
    fetchStats();
  }, []);

  const handleDownloadReport = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/impact/report/pdf`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `foodbridge_global_impact_report.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        alert('Error generating PDF report.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // SVG chart parameters representing Category distributions
  // (We simulate distributions based on current category volumes)
  const chartData = [
    { label: 'Cooked', value: Math.round(stats.foodWastePreventedKg * 0.45) || 280, color: 'var(--primary)' },
    { label: 'Raw', value: Math.round(stats.foodWastePreventedKg * 0.25) || 150, color: 'var(--secondary)' },
    { label: 'Bakery', value: Math.round(stats.foodWastePreventedKg * 0.15) || 90, color: 'var(--accent-yellow)' },
    { label: 'Dairy', value: Math.round(stats.foodWastePreventedKg * 0.10) || 60, color: 'var(--accent-blue)' },
    { label: 'Canned', value: Math.round(stats.foodWastePreventedKg * 0.05) || 36, color: 'var(--text-muted)' }
  ];

  const maxVal = Math.max(...chartData.map(d => d.value)) || 100;

  return (
    <div className="container fade-in" style={{ padding: '40px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '32px', marginBottom: '8px' }}>Global Impact Dashboard</h2>
          <p style={{ color: 'var(--text-muted)' }}>Real-time statistics of meals distributed, waste redirected, and environmental saving logs.</p>
        </div>
        <button onClick={handleDownloadReport} className="btn btn-secondary" disabled={loading} style={{ padding: '12px 24px' }}>
          {loading ? 'Generating PDF...' : '📥 Download PDF Impact Report'}
        </button>
      </div>

      {/* Aggregate metrics grid */}
      <div className="impact-grid">
        <div className="impact-metric-panel">
          <span style={{ fontSize: '32px' }}>🍲</span>
          <h4 style={{ marginTop: '8px' }}>{t('statMeals')}</h4>
          <div className="impact-metric-num">{stats.mealsDistributed}</div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Equivalent servings directed to community tables</p>
        </div>

        <div className="impact-metric-panel">
          <span style={{ fontSize: '32px' }}>⚖️</span>
          <h4 style={{ marginTop: '8px' }}>Food Waste Saved</h4>
          <div className="impact-metric-num">{stats.foodWastePreventedKg} kg</div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Total organic mass prevented from landfill rot</p>
        </div>

        <div className="impact-metric-panel">
          <span style={{ fontSize: '32px' }}>🏠</span>
          <h4 style={{ marginTop: '8px' }}>NGO Partners Served</h4>
          <div className="impact-metric-num">{stats.beneficiariesServed}</div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Verified shelters and community feeding programs</p>
        </div>
      </div>

      {/* Environmental savings panel */}
      <div className="glass-card" style={{ marginBottom: '40px', background: 'rgba(27, 94, 32, 0.05)', border: '2px solid var(--primary-light)' }}>
        <h3 style={{ color: 'var(--primary)', marginBottom: '16px' }}>🌱 Environmental Footprint Mitigation</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
          <div>
            <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Greenhouse Gas CO2 Offset</h4>
            <div style={{ fontSize: '28px', fontWeight: '800', color: 'var(--primary)' }}>{stats.co2SavedKg} kg CO2e</div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
              Organic matter rotting in landfill releases methane, a greenhouse gas 25x more potent than CO2. Direct routing offsets this hazard.
            </p>
          </div>
          <div>
            <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Embedded Water Saved</h4>
            <div style={{ fontSize: '28px', fontWeight: '800', color: 'var(--accent-blue)' }}>{stats.waterSavedLiters.toLocaleString()} Liters</div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
              Conserves the embedded agricultural water footprint required to raise, grow, wash, and manufacture food commodities.
            </p>
          </div>
        </div>
      </div>

      {/* category Chart using responsive SVGs */}
      <div className="chart-wrapper">
        <h3 style={{ fontSize: '18px', marginBottom: '24px' }}>📊 Food Saved by Category (in Kilograms)</h3>
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg className="svg-chart" viewBox="0 0 500 250" preserveAspectRatio="none">
            {/* Grid Lines */}
            <line x1="50" y1="40" x2="480" y2="40" stroke="var(--card-border)" strokeWidth="0.5" />
            <line x1="50" y1="90" x2="480" y2="90" stroke="var(--card-border)" strokeWidth="0.5" />
            <line x1="50" y1="140" x2="480" y2="140" stroke="var(--card-border)" strokeWidth="0.5" />
            <line x1="50" y1="190" x2="480" y2="190" stroke="var(--card-border)" strokeWidth="0.5" />

            {/* Y Axis markings */}
            <text x="15" y="45" className="svg-text">{maxVal} kg</text>
            <text x="15" y="115" className="svg-text">{Math.round(maxVal / 2)} kg</text>
            <text x="25" y="195" className="svg-text">0 kg</text>

            {/* Render Bars */}
            {chartData.map((d, index) => {
              const barWidth = 48;
              const gap = 36;
              const x = 70 + index * (barWidth + gap);
              
              // Calculate height proportional to value
              const barHeight = (d.value / maxVal) * 150;
              const y = 190 - barHeight;

              return (
                <g key={d.label}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill={d.color}
                    rx="4"
                    className="svg-bar"
                  />
                  {/* value label above bar */}
                  <text
                    x={x + barWidth / 2}
                    y={y - 8}
                    textAnchor="middle"
                    className="svg-text"
                    style={{ fontWeight: 'bold' }}
                  >
                    {d.value}
                  </text>
                  {/* label below bar */}
                  <text
                    x={x + barWidth / 2}
                    y="215"
                    textAnchor="middle"
                    className="svg-text"
                    style={{ fontWeight: 'bold' }}
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}

            {/* Axis Lines */}
            <line x1="50" y1="190" x2="480" y2="190" className="svg-axis" />
            <line x1="50" y1="40" x2="50" y2="190" className="svg-axis" />
          </svg>
        </div>
      </div>
    </div>
  );
}

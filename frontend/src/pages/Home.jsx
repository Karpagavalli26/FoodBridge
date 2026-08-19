import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../context/AuthContext';

export default function Home() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    mealsDistributed: 1540,
    foodWastePreventedKg: 616,
    beneficiariesServed: 12,
    co2SavedKg: 1540
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/impact/stats`);
        const data = await res.json();
        if (data.success) {
          setStats(data.stats);
        }
      } catch (err) {
        console.warn('Could not fetch real-time stats, using seeds:', err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="impact-badge">
              🌱 {t('heroTag')}
            </div>
            <h1>{t('heroTitle')}</h1>
            <p>{t('heroDesc')}</p>
            <div className="hero-cta">
              <Link to="/register?role=donor" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '15px' }}>
                {t('btnDonate')} &rarr;
              </Link>
              <Link to="/register?role=receiver" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '15px' }}>
                {t('btnClaim')} &rarr;
              </Link>
              <Link to="/about" className="btn btn-outline" style={{ padding: '14px 28px', fontSize: '15px' }}>
                {t('btnLearnMore')}
              </Link>
            </div>
          </div>
          <div className="hero-image-wrapper">
            <div className="glass-card" style={{ padding: '40px', maxWidth: '450px', transform: 'rotate(2deg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <span style={{ fontSize: '24px' }}>🍎</span>
                <span className="status-badge status-available">AI Analyzed</span>
              </div>
              <h3 style={{ marginBottom: '8px' }}>Organic Salad Greens Surplus</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Quantity: 12 kg • Expiry: 4 hours<br />
                Priority Score: 94/100 (CRITICAL)
              </p>
              <div style={{ background: 'var(--bg-gradient-start)', padding: '12px', borderRadius: '8px', fontSize: '12px', borderLeft: '3px solid var(--secondary)' }}>
                🤖 AI recommendation: Dispatch immediately to nearby drop-in shelters with refrigeration.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="stats-banner" style={{ background: 'var(--card-bg)', borderY: '1px solid var(--card-border)' }}>
        <div className="container stats-grid">
          <div className="stat-item">
            <div className="stat-value">{stats.mealsDistributed}+</div>
            <div className="stat-label">{t('statMeals')}</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{stats.foodWastePreventedKg} kg</div>
            <div className="stat-label">{t('statWaste')}</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{stats.beneficiariesServed}</div>
            <div className="stat-label">{t('statNGOs')}</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{stats.co2SavedKg} kg</div>
            <div className="stat-label">{t('statCO2')}</div>
          </div>
        </div>
      </section>

      {/* SDGs Showcase */}
      <section className="sdg-section">
        <div className="container">
          <div className="section-title">
            <h2>{t('sdgTitle')}</h2>
            <p>FoodBridge AI directly contributes to the United Nations 2030 Sustainability Agenda.</p>
          </div>
          <div className="sdg-grid">
            <div className="sdg-card sdg-2">
              <div className="sdg-icon">2</div>
              <div className="sdg-info">
                <h3>{t('sdg2Title')}</h3>
                <p>{t('sdg2Desc')}</p>
                <div style={{ marginTop: '16px', fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '4px' }}>
                  🎯 Our impact: We connect restaurants and hotels directly to food banks, ensuring surplus edible meals feed hungry people rather than rotting in landfills.
                </div>
              </div>
            </div>
            <div className="sdg-card sdg-12">
              <div className="sdg-icon">12</div>
              <div className="sdg-info">
                <h3>{t('sdg12Title')}</h3>
                <p>{t('sdg12Desc')}</p>
                <div style={{ marginTop: '16px', fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '4px' }}>
                  🎯 Our impact: Through precision tracking, real-time routing, and local proximity matching, we minimize food logistics footprints and curb organic waste streams.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

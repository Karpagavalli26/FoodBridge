import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function About() {
  const { t } = useLanguage();

  return (
    <div className="container fade-in" style={{ paddingY: '60px' }}>
      <div className="section-title" style={{ marginTop: '40px' }}>
        <h2>About FoodBridge AI</h2>
        <p>Bridging communities and reducing waste through intelligent logistics.</p>
      </div>

      <div className="about-grid">
        <div>
          <h3 style={{ fontSize: '24px', marginBottom: '16px', color: 'var(--secondary-dark)' }}>
            ⚠️ {t('aboutProblem')}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '20px', lineHeight: '1.8' }}>
            {t('aboutProblemDesc')}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.8' }}>
            When edible surplus is thrown away, all the water, land, labor, and fuel used to produce, process, and transport it is also wasted. FoodBridge AI was built to solve this critical systemic mismatch.
          </p>
        </div>
        <div className="glass-card" style={{ padding: '36px' }}>
          <h3 style={{ fontSize: '22px', marginBottom: '16px', color: 'var(--primary)' }}>
            💡 {t('aboutSolution')}
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-main)', lineHeight: '1.8' }}>
            {t('aboutSolutionDesc')}
          </p>
        </div>
      </div>

      <div style={{ marginTop: '80px' }}>
        <h3 style={{ fontSize: '28px', textAlign: 'center', marginBottom: '40px' }}>How FoodBridge AI Works</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px' }}>
          
          <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
            <div className="step-number" style={{ margin: '0 auto 16px auto' }}>1</div>
            <h4 style={{ fontSize: '18px', marginBottom: '12px' }}>{t('step1Title')}</h4>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>{t('step1Desc')}</p>
          </div>

          <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
            <div className="step-number" style={{ margin: '0 auto 16px auto' }}>2</div>
            <h4 style={{ fontSize: '18px', marginBottom: '12px' }}>{t('step2Title')}</h4>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>{t('step2Desc')}</p>
          </div>

          <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
            <div className="step-number" style={{ margin: '0 auto 16px auto' }}>3</div>
            <h4 style={{ fontSize: '18px', marginBottom: '12px' }}>{t('step3Title')}</h4>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>{t('step3Desc')}</p>
          </div>

        </div>
      </div>
    </div>
  );
}

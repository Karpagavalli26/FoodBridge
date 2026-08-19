import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t, lang } = useLanguage();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <h3 style={{ fontSize: '20px', marginBottom: '16px' }}>FoodBridge AI</h3>
          <p style={{ fontSize: '14px', marginBottom: '16px' }}>{t('footerText')}</p>
          <p style={{ fontSize: '13px', opacity: 0.8 }}>
            Empowering communities to reach SDG 2 (Zero Hunger) & SDG 12 (Responsible Consumption & Production) through technology.
          </p>
        </div>
        
        <div className="footer-col">
          <h4>Platform</h4>
          <ul style={{ paddingLeft: '0', marginTop: '12px' }}>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/impact">Impact Hub</Link></li>
            <li><Link to="/contact">Support & Contact</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Get Involved</h4>
          <ul style={{ paddingLeft: '0', marginTop: '12px' }}>
            <li><Link to="/register?role=donor">Join as Donor</Link></li>
            <li><Link to="/register?role=receiver">Register NGO / Shelter</Link></li>
            <li><Link to="/login">Partner Portal</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact Details</h4>
          <p style={{ fontSize: '14px', marginTop: '12px', lineHeight: '2' }}>
            📧 contact@foodbridge.ai<br />
            📞 +1 (555) FOOD-AID<br />
            📍 San Francisco, CA
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} FoodBridge AI Network. All rights reserved.</p>
      </div>
    </footer>
  );
}

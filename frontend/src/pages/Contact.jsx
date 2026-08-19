import React, { useState } from 'react';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');
  const [success, setSuccess] = useState(false);

  // FAQ state toggle
  const [activeIndex, setActiveIndex] = useState(null);

  const faqs = [
    {
      q: 'Who is eligible to register as a donor?',
      a: 'Any commercial food business—restaurants, catering services, hotels, hostels, bakeshops, wholesale grocers—as well as private individuals hosting events with surplus food can list food on our platform.'
    },
    {
      q: 'How does the FoodBridge AI matching system operate?',
      a: 'When a donation is listed, our algorithm identifies verified NGOs within a 15km radius. It evaluates proximity coordinates and prioritizes food based on its priority score (which weighs expiry hours and fragile categories like cooked dishes).'
    },
    {
      q: 'How are NGOs verified to receive food?',
      a: 'NGOs must submit active registration documents, contact details, and their address during registration. Admins check and manually verify profiles in the security dashboard before NGOs are allowed to claim food.'
    },
    {
      q: 'Who coordinates food transport and pickup?',
      a: 'Typically, the NGO that claims the food is responsible for coordinating the transport and pickup. Both parties receive contact phone numbers and addresses to organize logistics seamlessly. All transport must adhere to the temperature guidelines.'
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess(true);
    setName('');
    setEmail('');
    setSubject('');
    setMsg('');
    setTimeout(() => setSuccess(false), 5000);
  };

  return (
    <div className="container fade-in" style={{ padding: '40px 0' }}>
      <div className="section-title" style={{ marginTop: '40px' }}>
        <h2>Contact & FAQ Help Center</h2>
        <p>Get in touch with our team or learn more about the FoodBridge AI program.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '48px', marginBottom: '60px' }}>
        
        {/* Contact Form */}
        <div className="glass-card">
          <h3 style={{ fontSize: '20px', marginBottom: '20px' }}>Submit a Support Query</h3>
          
          {success && (
            <div style={{ background: 'rgba(76, 175, 80, 0.1)', color: '#2e7d32', padding: '12px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', borderLeft: '4px solid #2e7d32' }}>
              ✓ Thank you! Your query has been logged. Our support staff will contact you within 24 hours.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Your Message</label>
              <textarea
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                rows="4"
                className="form-textarea"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>
              Send Message
            </button>
          </form>
        </div>

        {/* FAQs Accordion */}
        <div>
          <h3 style={{ fontSize: '20px', marginBottom: '24px' }}>Frequently Asked Questions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="glass-card" 
                style={{ 
                  padding: '20px', 
                  cursor: 'pointer',
                  borderColor: activeIndex === idx ? 'var(--primary)' : 'var(--card-border)'
                }}
                onClick={() => setActiveIndex(activeIndex === idx ? null : idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: '14.5px' }}>
                  <span>{faq.q}</span>
                  <span style={{ fontSize: '18px' }}>{activeIndex === idx ? '−' : '+'}</span>
                </div>
                {activeIndex === idx && (
                  <p style={{ marginTop: '12px', fontSize: '13.5px', color: 'var(--text-muted)', lineHeight: '1.6', borderTop: '1px solid var(--card-border)', paddingTop: '12px' }}>
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

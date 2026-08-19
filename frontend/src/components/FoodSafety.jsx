import React from 'react';

export default function FoodSafety({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10001,
        padding: '24px',
      }}
    >
      <div
        className="glass-card fade-in"
        style={{
          maxWidth: '650px',
          width: '100%',
          maxHeight: '85vh',
          overflowY: 'auto',
          position: 'relative',
          background: 'var(--card-bg)',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            background: 'none',
            border: 'none',
            fontSize: '28px',
            color: 'var(--text-muted)',
            cursor: 'pointer',
          }}
        >
          &times;
        </button>

        <h2
          style={{
            color: 'var(--primary)',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          🛡️ Food Safety & Hygiene Guidelines
        </h2>

        <p
          style={{
            color: 'var(--text-muted)',
            marginBottom: '24px',
            fontSize: '14px',
          }}
        >
          To protect receivers and support high standards of food redirection,
          all donors and NGOs must adhere strictly to these criteria.
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div
            style={{
              borderLeft: '4px solid var(--secondary)',
              paddingLeft: '16px',
            }}
          >
            <h3 style={{ fontSize: '16px', marginBottom: '6px' }}>
              1. Temperature Controls
            </h3>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>
              • <strong>Hot Foods:</strong> Must be kept above 60°C until
              pickup, packed in insulated food-grade containers.
              <br />
              • <strong>Cold/Dairy Foods:</strong> Must be held below 4°C.
              Transit time should not exceed 2 hours unless refrigerated
              transport is active.
            </p>
          </div>

          <div
            style={{
              borderLeft: '4px solid var(--primary)',
              paddingLeft: '16px',
            }}
          >
            <h3 style={{ fontSize: '16px', marginBottom: '6px' }}>
              2. Excluded Foods (Strictly Prohibited)
            </h3>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>
              • Seafood or raw shellfish.
              <br />
              • Unpasteurized milk products.
              <br />
              • Foods displaying visible decay, bad odors, or items packaged in
              dented, leaking, or rusted cans.
              <br />
              • Food leftovers that have already been plated and served directly
              to customers.
            </p>
          </div>

          <div
            style={{
              borderLeft: '4px solid var(--accent-blue)',
              paddingLeft: '16px',
            }}
          >
            <h3 style={{ fontSize: '16px', marginBottom: '6px' }}>
              3. Packaging & Labeling
            </h3>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>
              • All dishes must be packed in clean, unused, food-grade
              containers.
              <br />
              • Write the preparation time, estimated expiry hour, and allergen
              warnings (e.g. nuts, dairy, gluten) clearly on the package label.
            </p>
          </div>

          <div
            style={{
              borderLeft: '4px solid var(--accent-yellow)',
              paddingLeft: '16px',
            }}
          >
            <h3 style={{ fontSize: '16px', marginBottom: '6px' }}>
              4. NGO Verification
            </h3>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>
              • Food receivers must be verified non-profit organizations or
              authorized shelters.
              <br />
              • Inspect items carefully during pickup. NGOs retain the right and
              responsibility to reject donations failing safety checks.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: '32px',
            textAlign: 'right',
          }}
        >
          <button onClick={onClose} className="btn btn-primary">
            I Understand & Comply
          </button>
        </div>
      </div>
    </div>
  );
}
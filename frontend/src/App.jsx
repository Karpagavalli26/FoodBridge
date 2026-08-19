import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { io } from 'socket.io-client';

// Context Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';

// Stylesheet
import './styles/main.css';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import FoodSafety from './components/FoodSafety';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import DonorDashboard from './pages/DonorDashboard';
import ReceiverDashboard from './pages/ReceiverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ImpactHub from './pages/ImpactHub';
import Contact from './pages/Contact';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontWeight: 'bold' }}>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  const { user } = useAuth();
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Socket notification handling
  useEffect(() => {
    if (!user) return;

    // Establish Socket.io connection to backend
    const socket = io('http://localhost:5000');

    // Register active user ID
    socket.emit('register', user._id);

    // Listen for incoming notifications
    socket.on('notification', (newNotif) => {
      setToasts((prev) => [...prev, newNotif]);
      
      // Auto-expire toast after 6 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t._id !== newNotif._id));
      }, 6000);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const handleDismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t._id !== id));
  };

  return (
    <Router>
      <Navbar onOpenSafety={() => setSafetyOpen(true)} />
      
      {/* Toast Notification Container */}
      <div className="notif-toast-container">
        {toasts.map((t) => (
          <div key={t._id} className="notif-toast" onClick={() => handleDismissToast(t._id)}>
            <div style={{ fontSize: '20px' }}>🔔</div>
            <div>
              <strong style={{ fontSize: '13px', display: 'block', color: 'var(--primary-dark)' }}>{t.title}</strong>
              <span style={{ fontSize: '12px', color: 'var(--text-main)', display: 'block', marginTop: '4px' }}>{t.message}</span>
            </div>
            <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
          </div>
        ))}
      </div>

      <main className="fade-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/impact" element={<ImpactHub />} />
          <Route path="/contact" element={<Contact />} />
          
          {/* Dashboards */}
          <Route 
            path="/dashboard/donor" 
            element={
              <ProtectedRoute allowedRoles={['donor', 'admin']}>
                <DonorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/receiver" 
            element={
              <ProtectedRoute allowedRoles={['receiver', 'admin']}>
                <ReceiverDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
      <Chatbot />
      <FoodSafety isOpen={safetyOpen} onClose={() => setSafetyOpen(false)} />
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;

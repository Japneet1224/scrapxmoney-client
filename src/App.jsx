import React, { useState, useRef } from 'react';
import './App.css';
import './index.css';
import { Leaf, Recycle, LogOut, ArrowRight, Mail, Lock, User as UserIcon, CheckCircle2, AlertCircle, Info } from 'lucide-react';

const API_URL = "http://127.0.0.1:5000";

export default function App() {
  const [user, setUser] = useState(null);
  const [isLoginView, setIsLoginView] = useState(true);

  // Form States
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [scrapForm, setScrapForm] = useState({ material: '', weight: '', address: '' });

  // Custom Toast State
  const [toast, setToast] = useState({ id: 0, message: '', type: 'success', visible: false });
  const toastTimeout = useRef(null);

  // Custom Toast Trigger Function
  const triggerToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type, visible: true });
    
    // Clear any existing timer so they don't overlap
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    
    // Hide toast after 3 seconds
    toastTimeout.current = setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 3000);
  };

  // Handle Authentication
  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLoginView ? '/login' : '/register';
    
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      
      if (data.success) {
        if (isLoginView) {
          setUser(data.user);
          triggerToast("Login successful! Welcome back.", "success");
        } else {
          triggerToast("Registration successful! Please log in.", "success");
          setIsLoginView(true);
          setAuthForm({ name: '', email: '', password: '' });
        }
      } else {
        triggerToast(data.message, "error");
      }
    } catch (err) {
      triggerToast("Server error. Is your backend running?", "error");
    }
  };

  // Handle Scrap Submission
  const handleScrap = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/scrap`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...scrapForm,
          weight: Number(scrapForm.weight),
           userEmail: user.email })
      });
      const data = await res.json();
      
      if (data.success) {
        triggerToast("Scrap submitted successfully!", "success");
        setScrapForm({ material: '', weight: '', address: '' });
      } else {
        triggerToast(data.message, "error");
      }
    } catch (err) {
      triggerToast("Failed to submit scrap. Check connection.", "error");
    }
  };

  // Helper to render the Toast UI
  const renderToast = () => {
    if (!toast.visible) return null;
    return (
      <div key={toast.id} className={`custom-toast toast-${toast.type}`}>
        {toast.type === 'success' && <CheckCircle2 size={20} />}
        {toast.type === 'error' && <AlertCircle size={20} />}
        {toast.type === 'info' && <Info size={20} />}
        <span>{toast.message}</span>
        
        <div className="toast-progress"></div>
      </div>
    );
  };

  if (!user) {
    return (
      <>
        {renderToast()}
        <div className="auth-container">
          <div className="auth-left">
            <div className="auth-bg-shape"></div>
            <div className="auth-brand">
              <Recycle size={32} />
              <span>ScrapXMoney</span>
            </div>
            <div className="auth-hero">
              <h2>Turn waste into <br/>wealth, instantly.</h2>
              <p>Join the most efficient platform for logging and monetizing scrap materials. Sustainable for the planet, profitable for you.</p>
            </div>
            <div className="auth-footer">
              © 2026 AION Innovations
            </div>
          </div>

          <div className="auth-right">
            <div className="auth-card">
              <h2>{isLoginView ? 'Welcome back' : 'Create an account'}</h2>
              <p>{isLoginView ? 'Enter your details to access your dashboard.' : 'Start monetizing your scrap today.'}</p>

              <form onSubmit={handleAuth}>
                {!isLoginView && (
                  <div className="form-group">
                    <UserIcon className="input-icon" size={20} />
                    <input type="text" required placeholder="Full Name" className="custom-input"
                      value={authForm.name}
                      onChange={e => setAuthForm({...authForm, name: e.target.value})} />
                  </div>
                )}
                
                <div className="form-group">
                  <Mail className="input-icon" size={20} />
                  <input type="email" required placeholder="Email Address" className="custom-input"
                    value={authForm.email}
                    onChange={e => setAuthForm({...authForm, email: e.target.value})} />
                </div>

                <div className="form-group">
                  <Lock className="input-icon" size={20} />
                  <input type="password" required placeholder="Password" className="custom-input"
                    value={authForm.password}
                    onChange={e => setAuthForm({...authForm, password: e.target.value})} />
                </div>

                <button type="submit" className="btn-primary">
                  {isLoginView ? 'Sign In' : 'Register'} <ArrowRight size={18} />
                </button>
              </form>

              <div className="auth-toggle">
                {isLoginView ? "Don't have an account? " : "Already have an account? "}
                <button onClick={() => setIsLoginView(!isLoginView)}>
                  {isLoginView ? 'Sign up' : 'Log in'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {renderToast()}
      <div className="dashboard-container">
        <nav className="navbar">
          <div className="nav-brand">
            <Recycle size={24} /> ScrapXMoney
          </div>
          <div className="nav-user">
            <span>Hello, {user.name}</span>
            <button onClick={() => {
              setUser(null);
              triggerToast("Logged out successfully", "info");
            }} className="btn-logout">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </nav>

        <main className="main-content">
          <div className="page-header">
            <h1>Scrap Control Center</h1>
            <p>Log new materials and prepare them for pickup.</p>
          </div>

          <div className="dashboard-grid">
            <div className="card">
              <h2 className="card-title">
                <Leaf color="#10b981" /> New Submission
              </h2>
              
              <form onSubmit={handleScrap}>
                <div className="input-row">
                  <div>
                    <label>Material Type</label>
                    <select required value={scrapForm.material} className="custom-input" style={{paddingLeft: '1rem'}}
                      onChange={e => setScrapForm({...scrapForm, material: e.target.value})}>
                      <option value="" disabled>Select Material...</option>
                      <option value="Plastic">Plastic</option>
                      <option value="Metal">Metal</option>
                      <option value="Paper">Paper / Cardboard</option>
                      <option value="E-Waste">Electronics (E-Waste)</option>
                    </select>
                  </div>
                  <div>
                    <label>Estimated Weight (kg)</label>
                    <input type="number" required min="1" value={scrapForm.weight} placeholder="e.g. 50" className="custom-input" style={{paddingLeft: '1rem'}}
                      onChange={e => setScrapForm({...scrapForm, weight: e.target.value})} />
                  </div>
                </div>

                <div className="form-group">
                  <label>Pickup Address</label>
                  <textarea required rows="3" value={scrapForm.address} placeholder="Enter full address for collection..." className="custom-input"
                    onChange={e => setScrapForm({...scrapForm, address: e.target.value})}></textarea>
                </div>

                <button type="submit" className="btn-primary btn-dark">
                  Submit Record <ArrowRight size={18} />
                </button>
              </form>
            </div>

            <div className="info-widget">
              <h3>Why use ScrapXMoney?</h3>
              <ul className="info-list">
                <li>
                  <div className="icon-bg"><Leaf size={12} color="#065f46" /></div>
                  Real-time tracking of your recyclable assets.
                </li>
                <li>
                  <div className="icon-bg"><Leaf size={12} color="#065f46" /></div>
                  Direct integration with regional processing centers.
                </li>
                <li>
                  <div className="icon-bg"><Leaf size={12} color="#065f46" /></div>
                  Transparent valuation based on current market rates.
                </li>
              </ul>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
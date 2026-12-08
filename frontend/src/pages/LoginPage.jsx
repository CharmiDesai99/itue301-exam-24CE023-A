import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const LoginPage = () => {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, token, role, customer } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password, phone };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      login(data.customer, data.token);
      if (data.customer?.role === 'agent') {
        navigate('/agent');
      } else {
        navigate('/my-parcels');
      }
    } catch {
      setError('Unable to connect to the server. Please check backend status.');
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    return (
      <div className="card auth-card">
        <h2 className="section-title">Welcome back, {customer?.name || 'User'}</h2>
        <p className="card-subtitle">
          Signed in with <strong>{role}</strong> access. Choose an action below to continue.
        </p>
        <div className="auth-quick-actions">
          <button type="button" className="btn btn-primary" onClick={() => navigate('/book')}>
            Book a Parcel
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/my-parcels')}>
            View My Parcels
          </button>
          {role === 'agent' && (
            <button type="button" className="btn btn-outline" onClick={() => navigate('/agent')}>
              Open Agent Panel
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="card auth-card">
      <div className="tab-row">
        <button
          type="button"
          className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          Login
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          Register
        </button>
      </div>

      <h2 className="section-title">
        {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create Customer Account'}
      </h2>
      <p className="card-subtitle">
        {mode === 'login'
          ? 'Access courier bookings, live tracking, and hub operations.'
          : 'Register as a SwiftParcel customer to start shipping parcels.'}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-stack">
        {mode === 'register' && (
          <label>
            Full Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Enter full name"
            />
          </label>
        )}

        <label>
          Email Address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter password"
          />
        </label>

        {mode === 'register' && (
          <label>
            Phone Number (optional)
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
            />
          </label>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </div>
  );
};

export default LoginPage;

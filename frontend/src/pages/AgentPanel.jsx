import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AgentPanel = () => {
  const [hubs, setHubs] = useState([]);
  const [cacheHeader, setCacheHeader] = useState('');
  const [parcelIdOrTracking, setParcelIdOrTracking] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const fetchHubs = async () => {
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs`);
      setCacheHeader(res.headers.get('X-Cache') || '');
      const json = await res.json();
      if (res.ok && Array.isArray(json.data)) {
        setHubs(json.data);
      }
    } catch {
      setError('Failed to load hubs');
    }
  };

  useEffect(() => {
    fetchHubs();
  }, []);

  const handleToggleHub = async (hub) => {
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isOperational: !hub.isOperational }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Failed to update hub');
        return;
      }

      setHubs((prev) => prev.map((h) => (h._id === hub._id ? json.data : h)));
      setMessage(`Hub "${hub.name}" updated & cache invalidated.`);
    } catch {
      setError('Network error while updating hub');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await fetch(
        `${API_URL}/api/v1/parcels/${parcelIdOrTracking.trim()}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Failed to update parcel status');
        return;
      }

      setMessage(
        `Parcel ${json.data?.trackingId || parcelIdOrTracking} updated to "${json.data?.status}".`
      );
      setParcelIdOrTracking('');
    } catch {
      setError('Network error while updating parcel status');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-meta">
          <h2 className="section-title">Agent Operations Panel</h2>
          <p className="muted">Manage dispatch hub availability and sequential parcel delivery stages.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="agent-grid">
        <div className="card">
          <h3>Update Parcel Status</h3>
          <p className="card-subtitle">
            Sequential transitions: booked → in-transit → out-for-delivery → delivered
          </p>
          <form onSubmit={handleStatusUpdate} className="form-stack">
            <label>
              Parcel ID or Tracking ID
              <input
                type="text"
                value={parcelIdOrTracking}
                onChange={(e) => setParcelIdOrTracking(e.target.value)}
                required
                placeholder="e.g., SP173... or MongoDB _id"
              />
            </label>

            <label>
              Next Status
              <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </label>

            <button type="submit" className="btn btn-primary btn-block">
              Update Status
            </button>
          </form>
        </div>

        <div className="card">
          <div className="hub-header">
            <h3>Hub Management</h3>
            <div className="hub-header-actions">
              {cacheHeader && <span className="cache-tag">X-Cache: {cacheHeader}</span>}
              <button type="button" className="btn btn-outline" onClick={fetchHubs}>
                Refresh Hubs
              </button>
            </div>
          </div>
          <div className="hub-list">
            {hubs.map((hub) => (
              <div key={hub._id} className="hub-item">
                <div>
                  <strong>{hub.name}</strong>
                  <div className="muted">
                    {hub.city} — {hub.pincode}
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn ${hub.isOperational ? 'btn-success' : 'btn-danger'}`}
                  onClick={() => handleToggleHub(hub)}
                >
                  {hub.isOperational ? 'Operational' : 'Non-Operational'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;

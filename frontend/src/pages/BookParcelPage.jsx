import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BookParcelPage = () => {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Live estimated charge calculated during render
  const numericWeight = Number(weightKg) || 0;
  const estimatedCharge = Math.round(
    (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1)
  );

  useEffect(() => {
    const loadHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const json = await res.json();
        if (res.ok && Array.isArray(json.data)) {
          setHubs(json.data);
          const firstOperational = json.data.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (json.data.length > 0) {
            setOriginHubId(json.data[0]._id);
          }
        }
      } catch {
        setError('Unable to fetch origin hubs.');
      } finally {
        setLoadingHubs(false);
      }
    };

    loadHubs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Failed to book parcel');
        return;
      }

      setBookedTrackingId(data.data?.trackingId || '');
      setDestinationCity('');
      setWeightKg('1');
    } catch {
      setError('Network error while booking parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <h2 className="section-title">Book a Parcel</h2>
      <p className="card-subtitle">
        Select an operational dispatch hub and get an instant shipping fare estimate.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedTrackingId && (
        <div className="alert alert-success">
          Parcel booked successfully! Your Tracking ID: <strong>{bookedTrackingId}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-stack">
        <label>
          Origin Hub
          {loadingHubs ? (
            <p className="muted">Loading hubs...</p>
          ) : (
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select origin hub
              </option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode})
                  {!hub.isOperational ? ' [Non-Operational]' : ''}
                </option>
              ))}
            </select>
          )}
        </label>

        <label>
          Destination City
          <input
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            required
            placeholder="e.g., Mumbai"
          />
        </label>

        <div className="form-grid-two">
          <label>
            Weight (kg) — 0.1 to 30
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </label>

          <label>
            Service Type
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="standard">Standard (1x)</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </label>
        </div>

        <div className="estimate-box">
          <div className="estimate-label">
            <span>Estimated Charge</span>
            <small>Base ₹50 + ₹20/kg ({serviceType === 'express' ? '1.5x Express' : '1x Standard'})</small>
          </div>
          <strong className="estimate-amount">₹{estimatedCharge}</strong>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={submitting || loadingHubs}
        >
          {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
        </button>
      </form>
    </div>
  );
};

export default BookParcelPage;

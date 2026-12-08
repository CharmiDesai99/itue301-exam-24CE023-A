import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const MyParcelsPage = () => {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!response.ok) {
          setError('Unable to load your parcels. Please try again.');
          return;
        }

        const json = await response.json();
        setParcels(Array.isArray(json.data) ? json.data : []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${targetParcel._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await response.json();
      if (!response.ok) {
        setError(json.message || 'Unable to cancel parcel.');
        return;
      }

      setParcels((prev) =>
        prev.map((p) =>
          p.trackingId === trackingId ? { ...p, status: 'cancelled' } : p
        )
      );
    } catch {
      setError('Unable to cancel parcel. Please try again.');
    }
  };

  const filteredParcels =
    statusFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-meta">
          <h2 className="section-title">My Parcels</h2>
          <p className="muted">
            Showing {filteredParcels.length} of {parcels.length} shipment{parcels.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter">Status:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="booked">Booked</option>
            <option value="in-transit">In-Transit</option>
            <option value="out-for-delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading && <div className="loading-box">Loading your parcels...</div>}
      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p>No parcels found for the selected filter.</p>
        </div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParcelsPage;

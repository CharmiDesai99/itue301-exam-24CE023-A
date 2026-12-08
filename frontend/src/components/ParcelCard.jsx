const STATUS_CLASS_MAP = {
  booked: 'badge-booked',
  'in-transit': 'badge-transit',
  'out-for-delivery': 'badge-ofd',
  delivered: 'badge-delivered',
  cancelled: 'badge-cancelled',
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
}) => {
  const badgeClass = STATUS_CLASS_MAP[status] || 'badge-booked';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="tracking-wrap">
          <strong className="tracking-id">{trackingId}</strong>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
        <span className={`status-badge ${badgeClass}`}>{status}</span>
      </div>

      <div className="parcel-details-grid">
        {originHub && (
          <div className="detail-item detail-full">
            <span className="detail-label">Origin Hub</span>
            <span className="detail-value">
              {originHub.name} ({originHub.city})
            </span>
          </div>
        )}

        <div className="detail-item">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Service</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Total Charge</span>
          <span className="detail-value detail-charge">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Booking
          </button>
        </div>
      )}
    </article>
  );
};

export default ParcelCard;

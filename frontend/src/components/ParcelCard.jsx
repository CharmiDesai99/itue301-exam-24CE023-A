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
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div className="tracking-wrap">
          <strong className="tracking-id">{trackingId}</strong>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
        <span className={`status-badge ${badgeClass}`}>{status}</span>
      </div>

      <div className="parcel-card-body">
        {originHub && (
          <p>
            <strong>Origin Hub:</strong> {originHub.name} ({originHub.city})
          </p>
        )}
        <p>
          <strong>Destination:</strong> {destinationCity}
        </p>
        <p>
          <strong>Weight:</strong> {weightKg} kg
        </p>
        <p>
          <strong>Service:</strong> {serviceType}
        </p>
        <p>
          <strong>Charge:</strong> ₹{charge}
        </p>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default ParcelCard;

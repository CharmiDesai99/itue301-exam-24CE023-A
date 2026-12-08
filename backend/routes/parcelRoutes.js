const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

const ALLOWED_NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const generateTrackingId = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
};

const findParcelByIdOrTracking = async (idParam) => {
  if (typeof idParam === 'string' && idParam.startsWith('SP')) {
    return Parcel.findOne({ trackingId: idParam });
  }
  return Parcel.findById(idParam);
};

// POST /api/v1/parcels
router.post('/', authGuard, validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub not found',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub is currently non-operational',
      });
    }

    // Calculate charge strictly on the backend
    const multiplier = serviceType === 'express' ? 1.5 : 1;
    const charge = Math.round((50 + 20 * weightKg) * multiplier);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    let customerEmail = req.user.email;
    if (!customerEmail) {
      const customer = await Customer.findById(req.user.id).select('email');
      customerEmail = customer ? customer.email : 'unknown';
    }

    // Emit event asynchronously; do not block 201 response
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customerEmail,
    });

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/parcels/my
router.get('/my', authGuard, async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only cancel your own parcels',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status. Only 'booked' parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully',
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/parcels/:id/status
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const { status: nextStatus } = req.body;
    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: 'Target status is required',
      });
    }

    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const expectedNext = ALLOWED_NEXT_STATUS[parcel.status];
    if (!expectedNext || expectedNext !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: expectedNext
          ? `Invalid status transition from '${parcel.status}' to '${nextStatus}'. Expected '${expectedNext}'.`
          : `Parcel in '${parcel.status}' status cannot transition further.`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: `Parcel status updated to '${nextStatus}'`,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'all_hubs';

// GET /api/v1/hubs
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        data: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      count: hubs.length,
      data: hubs,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/hubs/:id
router.patch('/:id', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const updates = {};
    const allowedFields = ['name', 'city', 'pincode', 'isOperational'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: 'Hub updated and cache invalidated',
      data: hub,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports.hubCache = hubCache;

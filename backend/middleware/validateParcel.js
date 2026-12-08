const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    errors.push('originHubId is required');
  }

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    errors.push('destinationCity is required');
  }

  const parsedWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || Number.isNaN(parsedWeight)) {
    errors.push('weightKg must be a valid number');
  } else if (parsedWeight < 0.1 || parsedWeight > 30) {
    errors.push('weightKg must be between 0.1 and 30');
  }

  const resolvedService = serviceType || 'standard';
  if (!['standard', 'express'].includes(resolvedService)) {
    errors.push("serviceType must be either 'standard' or 'express'");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  req.body.serviceType = resolvedService;
  req.body.weightKg = parsedWeight;
  return next();
};

module.exports = validateParcel;

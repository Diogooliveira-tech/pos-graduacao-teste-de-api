const service = require('../services/activityService');
const { asyncHandler } = require('../middleware/errors');

exports.getAllActivities = asyncHandler(async (req, res) => {
  res.json(await service.getAllActivities());
});

exports.getActivitiesById = asyncHandler(async (req, res) => {
  res.json(await service.getActivityById(req.params.id));
});

exports.createActivity = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createActivity(req.body));
});

exports.updateActivity = asyncHandler(async (req, res) => {
  // Mantém o status 201 utilizado nos exercícios originais do curso.
  res.status(201).json(await service.updateActivity(req.params.id, req.body));
});

exports.deleteActivity = asyncHandler(async (req, res) => {
  const result = await service.deleteActivity(req.params.id);
  res.status(204).end();
});

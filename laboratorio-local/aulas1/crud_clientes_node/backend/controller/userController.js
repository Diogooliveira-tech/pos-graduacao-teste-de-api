const service = require('../services/userService');
const { asyncHandler } = require('../middleware/errors');

exports.getAllUsers = asyncHandler(async (req, res) => {
  res.json(await service.getAllUsers());
});

exports.getUserById = asyncHandler(async (req, res) => {
  res.json(await service.getUserById(req.params.id));
});

exports.createUser = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createUser(req.body));
});

exports.updateUser = asyncHandler(async (req, res) => {
  // Mantém o status 201 utilizado nos exercícios originais do curso.
  res.status(201).json(await service.updateUser(req.params.id, req.body));
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const result = await service.deleteUser(req.params.id);
  if (!result) return res.status(404).json({ error: 'Usuário não encontrado' });
  res.status(204).end();
});

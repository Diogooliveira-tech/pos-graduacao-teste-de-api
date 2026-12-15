const service = require('../services/conteudoService');
const { asyncHandler } = require('../middleware/errors');

exports.getAllConteudos = asyncHandler(async (req, res) => {
  res.json(await service.getAllConteudos());
});

exports.getConteudoById = asyncHandler(async (req, res) => {
  res.json(await service.getConteudoById(req.params.id));
});

exports.createConteudo = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createConteudo(req.body));
});

exports.updateConteudo = asyncHandler(async (req, res) => {
  // Mantém o status 201 utilizado nos exercícios originais do curso.
  res.status(201).json(await service.updateConteudo(req.params.id, req.body));
});

exports.deleteConteudo = asyncHandler(async (req, res) => {
  const result = await service.deleteConteudo(req.params.id);
  res.json({ message: 'O conteúdo foi removido com sucesso!' });
});

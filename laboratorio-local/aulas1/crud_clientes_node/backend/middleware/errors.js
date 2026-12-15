const asyncHandler = handler => (req, res, next) => {
  Promise.resolve().then(() => handler(req, res, next)).catch(next);
};

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Corpo da requisição muito grande.' });
  if (err.code === 'SQLITE_CONSTRAINT' && err.message.includes('users.email')) {
    return res.status(422).json({ error: 'E-mail já está em uso' });
  }
  if (err.message === 'E-mail já está em uso') return res.status(422).json({ error: err.message });
  if (/não encontrad[oa]/i.test(err.message)) return res.status(404).json({ error: err.message });
  console.error('Erro no servidor:', err.message);
  res.status(500).json({ error: 'Erro interno do servidor.' });
}

module.exports = { asyncHandler, errorHandler };

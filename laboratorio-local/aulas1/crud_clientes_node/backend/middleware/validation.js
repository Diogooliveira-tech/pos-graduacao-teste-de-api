function validateBody(required, optional = []) {
  return (req, res, next) => {
    const data = req.body;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return res.status(422).json({ error: 'Envie um objeto JSON.' });
    }
    const missing = required.filter(key => typeof data[key] !== 'string' || !data[key].trim());
    if (missing.length) {
      return res.status(422).json({ error: `Os seguintes campos devem ser textos não vazios: ${missing.join(', ')}` });
    }
    const extra = Object.keys(data).filter(key => ![...required, ...optional].includes(key));
    if (extra.length) {
      return res.status(422).json({ error: `Campos extras encontrados: ${extra.join(', ')}` });
    }
    if (optional.some(key => key in data && (typeof data[key] !== 'string' || !data[key].trim()))) {
      return res.status(422).json({ error: 'Os campos opcionais, quando enviados, devem ser textos não vazios.' });
    }
    if ('email' in data && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      return res.status(422).json({ error: 'Informe um e-mail válido.' });
    }
    // Senhas não são normalizadas: espaços podem fazer parte delas.
    Object.keys(data).filter(key => key !== 'senha').forEach(key => { data[key] = data[key].trim(); });
    if (data.email) data.email = data.email.toLowerCase();
    next();
  };
}

function validateId(req, res, next) {
  if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(Number(req.params.id))) {
    return res.status(400).json({ error: 'O ID deve ser um número inteiro positivo.' });
  }
  next();
}

module.exports = { validateBody, validateId };

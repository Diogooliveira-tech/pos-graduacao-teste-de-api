const path = require('node:path');
const express = require('express');
const cors = require('cors');
const db = require('./model/database');
const { errorHandler } = require('./middleware/errors');
const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => db.ready.then(() => next(), next));

app.get('/health', (req, res, next) => {
  db.get('SELECT 1', err => err ? next(err) : res.json({ status: 'ok', database: 'sqlite' }));
});
app.use('/users', require('./routes/userRoutes'));
app.use('/activities', require('./routes/activityRoutes'));
app.use('/conteudos', require('./routes/conteudoRoutes'));
require('./docs/swagger')(app);

// Só os arquivos públicos são expostos, nunca o banco ou o código do backend.
const assets = {
  '/vendor/jquery.min.js': 'jquery/dist/jquery.min.js',
  '/vendor/bootstrap.min.css': 'bootstrap/dist/css/bootstrap.min.css',
  '/vendor/bootstrap.bundle.min.js': 'bootstrap/dist/js/bootstrap.bundle.min.js',
  '/vendor/axios.min.js': 'axios/dist/axios.min.js',
  '/vendor/jquery.mask.min.js': 'jquery-mask-plugin/dist/jquery.mask.min.js',
};
for (const [url, moduleFile] of Object.entries(assets)) {
  const [packageName, ...relativePath] = moduleFile.split('/');
  const file = path.join(path.dirname(require.resolve(`${packageName}/package.json`)), ...relativePath);
  app.get(url, (req, res) => res.sendFile(file));
}
const frontend = path.join(__dirname, '../frontend');
app.get('/', (req, res) => res.redirect('/pages/login.html'));
app.use(express.static(frontend));
// Compatibilidade com os caminhos das páginas usados no curso.
app.use(express.static(path.join(frontend, 'pages')));
app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));
app.use(errorHandler);

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  db.ready.then(() => {
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT deve estar entre 1 e 65535.');
    const server = app.listen(port, host, () => {
      console.log(`Aplicação: http://localhost:${port}`);
      console.log(`Swagger: http://localhost:${port}/api-docs`);
    });
    server.on('error', err => {
      console.error(err.code === 'EADDRINUSE' ? `A porta ${port} já está em uso. Encerre o outro servidor ou configure PORT.` : err.message);
      db.close(() => { process.exitCode = 1; });
    });
    const shutdown = () => server.close(() => db.close(() => { process.exitCode = 0; }));
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  }).catch(err => {
    console.error('Não foi possível iniciar:', err.message);
    db.close(() => { process.exitCode = 1; });
  });
}

module.exports = app;

// Cada suíte usa um SQLite em memória; nunca altera database.sqlite.
process.env.DB_PATH = ':memory:';
const app = require('../../aulas1/crud_clientes_node/backend/app');
const db = require('../../aulas1/crud_clientes_node/backend/model/database');

beforeAll(() => db.ready);
beforeEach(() => new Promise((resolve, reject) => {
  db.exec('DELETE FROM users; DELETE FROM activities; DELETE FROM conteudo;', err => err ? reject(err) : resolve());
}));
afterAll(() => new Promise((resolve, reject) => db.close(err => err ? reject(err) : resolve())));

module.exports = { app, db };

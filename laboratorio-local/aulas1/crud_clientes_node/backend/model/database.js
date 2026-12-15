const path = require('node:path');
const sqlite3 = require('sqlite3').verbose();

// O caminho padrão independe da pasta de onde o servidor foi iniciado.
const filename = process.env.DB_PATH === ':memory:' ? ':memory:'
  : path.resolve(__dirname, '..', process.env.DB_PATH || 'database.sqlite');
let resolveOpen;
let rejectOpen;
const opened = new Promise((resolve, reject) => { resolveOpen = resolve; rejectOpen = reject; });
const db = new sqlite3.Database(filename, err => err ? rejectOpen(err) : resolveOpen());
db.configure('busyTimeout', 10000);

db.ready = opened.then(() => new Promise((resolve, reject) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      telefone TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      senha TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      descricao TEXT NOT NULL,
      dataCadastro TEXT NOT NULL,
      cadastradoPor TEXT
    );
    CREATE TABLE IF NOT EXISTS conteudo (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      descricao TEXT NOT NULL,
      tipoConteudo TEXT NOT NULL,
      conteudo TEXT NOT NULL,
      dataCadastro TEXT NOT NULL
    );
    -- Protege também bases antigas, sem apagar ou alterar registros.
    CREATE TRIGGER IF NOT EXISTS users_unique_email_insert
    BEFORE INSERT ON users
    WHEN EXISTS (SELECT 1 FROM users WHERE lower(trim(email)) = lower(trim(NEW.email)))
    BEGIN SELECT RAISE(ABORT, 'UNIQUE constraint failed: users.email'); END;
    CREATE TRIGGER IF NOT EXISTS users_unique_email_update
    BEFORE UPDATE OF email ON users
    WHEN EXISTS (SELECT 1 FROM users WHERE lower(trim(email)) = lower(trim(NEW.email)) AND id <> NEW.id)
    BEGIN SELECT RAISE(ABORT, 'UNIQUE constraint failed: users.email'); END;
  `, err => err ? reject(err) : resolve());
}));

module.exports = db;

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('preserva uma base do curso e os dados sobrevivem à reabertura em outro processo', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'crud-api-test-'));
  const filename = path.join(directory, 'persistencia.sqlite');
  const project = path.resolve(__dirname, '../..');
  const model = path.join(project, 'aulas1/crud_clientes_node/backend/model/database.js');
  function run(code, cwd) {
    const result = spawnSync(process.execPath, ['-e', code], {
      cwd, env: { ...process.env, DB_PATH: filename }, encoding: 'utf8', timeout: 10000,
    });
    expect(result.error).toBeUndefined();
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    return result.stdout.trim();
  }
  try {
    // Estrutura antiga: sem UNIQUE ou NOT NULL. Nenhum registro deve ser apagado.
    run(`
      const sqlite3 = require('sqlite3');
      const db = new sqlite3.Database(process.env.DB_PATH);
      db.exec("CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, telefone TEXT, email TEXT, senha TEXT); INSERT INTO users (nome, telefone, email, senha) VALUES ('Aluno', '11', 'antigo@example.com', 'senha-antiga');", err => {
        if (err) throw err;
        db.close();
      });
    `, project);
    run(`
      const db = require(${JSON.stringify(model)});
      db.ready.then(() => db.run("INSERT INTO activities (titulo, descricao, dataCadastro) VALUES ('Persistência', 'Reiniciar servidor', '2026-01-01T00:00:00.000Z')", err => {
        if (err) throw err;
        db.close();
      })).catch(err => { throw err; });
    `, project);
    const data = JSON.parse(run(`
      const db = require(${JSON.stringify(model)});
      db.ready.then(() => db.get('SELECT nome, senha FROM users WHERE id = 1', (err, user) => {
        if (err) throw err;
        db.all('SELECT titulo FROM activities', (err, activities) => {
          if (err) throw err;
          db.run("INSERT INTO users (email) VALUES ('ANTIGO@example.com')", err => {
            console.log(JSON.stringify({ user, activities, duplicateCode: err && err.code }));
            db.close();
          });
        });
      })).catch(err => { throw err; });
    `, path.join(project, 'aulas1/crud_clientes_node/backend')));
    expect(data).toEqual({
      user: { nome: 'Aluno', senha: 'senha-antiga' },
      activities: [{ titulo: 'Persistência' }], duplicateCode: 'SQLITE_CONSTRAINT',
    });
  } finally {
    // Somente o arquivo temporário conhecido e a pasta vazia criada por este teste.
    if (fs.existsSync(filename)) fs.unlinkSync(filename);
    fs.rmdirSync(directory);
  }
});

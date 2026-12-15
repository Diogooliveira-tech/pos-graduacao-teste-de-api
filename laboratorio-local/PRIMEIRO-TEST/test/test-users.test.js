const request = require('supertest');
const { app, db } = require('../suporte/ambiente');

const user = { nome: 'Diogo de Teste', telefone: '(11) 12345-6789', email: 'diogo@example.com', senha: 'senha-de-estudo' };
const getStoredUser = id => new Promise((resolve, reject) => db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => err ? reject(err) : resolve(row)));

test('CRUD de usuários preserva senha omitida, altera e-mail e não expõe senha', async () => {
  const created = await request(app).post('/users').send(user).expect(201);
  const id = created.body.id;
  expect(created.body).toEqual({ id, nome: user.nome, telefone: user.telefone, email: user.email });
  const stored = await getStoredUser(id);
  expect(stored.senha).toMatch(/^scrypt:/);
  expect(stored.senha).not.toBe(user.senha);
  await request(app).get(`/users/${id}`).expect(200, created.body);
  const edited = { nome: 'Diogo atualizado', telefone: '11999999999', email: 'atualizado@example.com' };
  const updated = await request(app).put(`/users/${id}`).send(edited).expect(201);
  expect(updated.body).toEqual({ id, ...edited });
  expect((await getStoredUser(id)).senha).toBe(stored.senha);
  await request(app).put(`/users/${id}`).send({ ...edited, senha: 'nova-senha' }).expect(201);
  expect((await getStoredUser(id)).senha).not.toBe(stored.senha);
  const list = await request(app).get('/users').expect(200);
  expect(list.body).toHaveLength(1);
  expect(list.body[0]).not.toHaveProperty('senha');
  await request(app).delete(`/users/${id}`).expect(204);
  await request(app).get(`/users/${id}`).expect(404);
  await request(app).delete(`/users/${id}`).expect(404);
  await request(app).put(`/users/${id}`).send(edited).expect(404);
});

test('e-mail é único no cadastro e na edição, ignorando maiúsculas e espaços', async () => {
  await request(app).post('/users').send(user).expect(201);
  await request(app).post('/users').send({ ...user, email: ' DIOGO@EXAMPLE.COM ' }).expect(422);
  const other = await request(app).post('/users').send({ ...user, email: 'outro@example.com' }).expect(201);
  await request(app).put(`/users/${other.body.id}`).send(user).expect(422);
  const unchanged = await request(app).get(`/users/${other.body.id}`).expect(200);
  expect(unchanged.body.email).toBe('outro@example.com');
});

test('cadastros simultâneos não duplicam e-mail', async () => {
  const results = await Promise.all([request(app).post('/users').send(user), request(app).post('/users').send(user)]);
  expect(results.map(result => result.status).sort()).toEqual([201, 422]);
});

test.each([
  ['nome vazio', { nome: '' }],
  ['nome com espaços', { nome: '   ' }],
  ['senha booleana', { senha: false }],
  ['senha numérica', { senha: 1234 }],
  ['e-mail como array', { email: ['usuario@example.com'] }],
  ['e-mail inválido', { email: 'SouDeQA@3@usuario.com' }],
  ['campo extra', { administrador: true }],
])('valida %s', async (description, changes) => {
  await request(app).post('/users').send({ ...user, ...changes }).expect(422);
});

test('exige os campos e rejeita corpo em array', async () => {
  await request(app).post('/users').send({}).expect(422);
  await request(app).post('/users').send([user]).expect(422);
});

test.each(['abc', '0', '-1', '1.5', '9007199254740992'])('rejeita ID inválido %s', async id => {
  await request(app).get(`/users/${id}`).expect(400);
});

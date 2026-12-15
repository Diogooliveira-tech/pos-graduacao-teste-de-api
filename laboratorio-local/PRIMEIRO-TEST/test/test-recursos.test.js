const request = require('supertest');
const { app } = require('../suporte/ambiente');

describe.each([
  ['/activities', { titulo: 'Exercício de API', descricao: 'Validar status HTTP' }, 204],
  ['/conteudos', { titulo: 'Testes de API', descricao: 'Introdução', tipoConteudo: 'Teste de Integração', conteudo: 'GET, POST, PUT e DELETE' }, 200],
])('CRUD %s', (route, data, deleteStatus) => {
  test('cadastra, consulta, edita sem duplicar e exclui', async () => {
    const created = await request(app).post(route).send(data).expect(201);
    const id = created.body.id;
    expect(created.body).toMatchObject(data);
    expect(Number.isNaN(Date.parse(created.body.dataCadastro))).toBe(false);
    await request(app).get(`${route}/${id}`).expect(200, created.body);
    const updated = await request(app).put(`${route}/${id}`).send({ ...data, titulo: 'Título editado' }).expect(201);
    expect(updated.body).toMatchObject({ id, titulo: 'Título editado', dataCadastro: created.body.dataCadastro });
    const list = await request(app).get(route).expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].titulo).toBe('Título editado');
    await request(app).delete(`${route}/${id}`).expect(deleteStatus);
    await request(app).get(`${route}/${id}`).expect(404);
    await request(app).delete(`${route}/${id}`).expect(404);
    await request(app).put(`${route}/${id}`).send(data).expect(404);
  });

  test.each([{}, { titulo: '  ', descricao: 'texto' }, { titulo: true, descricao: [] }])('rejeita dados inválidos: %j', async payload => {
    await request(app).post(route).send(payload).expect(422);
  });

  test('rejeita campos extras e ID inválido', async () => {
    await request(app).post(route).send({ ...data, id: 42 }).expect(422);
    await request(app).get(`${route}/abc`).expect(400);
    await request(app).delete(`${route}/0`).expect(400);
  });
});

test('servidor, Swagger e arquivos do frontend estão disponíveis localmente', async () => {
  await request(app).get('/health').expect(200, { status: 'ok', database: 'sqlite' });
  await request(app).get('/').expect(302).expect('Location', '/pages/login.html');
  for (const url of ['/pages/login.html', '/pages/menuPrincipal.html', '/pages/menu.html', '/pages/cadastroUsuario.html', '/pages/cadastroAtividades.html', '/pages/cadastroConteudo.html', '/css/style.css', '/js/crud.js', '/vendor/jquery.min.js', '/vendor/bootstrap.min.css', '/vendor/bootstrap.bundle.min.js', '/vendor/axios.min.js', '/api-docs/']) {
    await request(app).get(url).expect(200);
  }
  const docs = await request(app).get('/api-docs.json').expect(200);
  for (const resource of ['/users', '/activities', '/conteudos']) {
    expect(docs.body.paths[resource]).toHaveProperty('post');
    expect(docs.body.paths[`${resource}/{id}`]).toHaveProperty('put');
  }
  await request(app).get('/database.sqlite').expect(404);
  await request(app).get('/backend/app.js').expect(404);
  await request(app).get('/rota-inexistente').expect(404);
});

test('JSON malformado retorna 400 e o servidor continua disponível', async () => {
  await request(app).post('/users').set('Content-Type', 'application/json').send('{ invalido').expect(400);
  await request(app).get('/health').expect(200);
});

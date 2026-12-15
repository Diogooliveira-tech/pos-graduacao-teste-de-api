const { JSDOM, VirtualConsole } = require('jsdom');
const request = require('supertest');
const { app } = require('../suporte/ambiente');
let server;
let origin;
let dom;

beforeAll(async () => {
  server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  origin = `http://127.0.0.1:${server.address().port}`;
});
afterEach(() => { if (dom) dom.window.close(); });
afterAll(() => new Promise(resolve => server.close(resolve)));

async function waitFor(predicate) {
  const deadline = Date.now() + 5000;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error('A tela não alcançou o estado esperado.');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

test.each([
  ['cadastroUsuario', 'userForm', 'userList', '/users', { nome: 'Pessoa teste', telefone: '11987654321', email: 'tela@example.com', senha: 'senha-teste' }, 'nome'],
  ['cadastroAtividades', 'activityForm', 'activityList', '/activities', { titulo: 'Atividade teste', descricao: 'Praticar o CRUD' }, 'titulo'],
  ['cadastroConteudo', 'contentForm', 'conteudoList', '/conteudos', { title: 'Conteúdo teste', description: 'Praticar integração', inputGroupSelect02: 'Teste de Integração', content: 'Conteúdo para estudos' }, 'title'],
])('tela %s integra cadastro, edição, novo cadastro e exclusão', async (page, formId, tableId, route, fields, titleId) => {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  dom = await JSDOM.fromURL(`${origin}/pages/${page}.html`, {
    resources: 'usable', runScripts: 'dangerously', virtualConsole,
    beforeParse(window) {
      // jsdom não implementa rolagem visual, que não altera o fluxo do CRUD.
      window.HTMLElement.prototype.scrollIntoView = () => {};
    },
  });
  const document = dom.window.document;
  const table = () => document.getElementById(tableId);
  const submit = () => document.getElementById('submitBtn');
  const sendForm = () => document.getElementById(formId).dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  await waitFor(() => table()?.textContent.includes('Nenhum registro') && !submit().disabled);
  for (const [id, value] of Object.entries(fields)) document.getElementById(id).value = value;
  sendForm();
  await waitFor(() => table().querySelector('[data-action="edit"]') && !submit().disabled);

  table().querySelector('[data-action="edit"]').click();
  await waitFor(() => submit().textContent === 'Salvar Alterações' && !submit().disabled);
  document.getElementById(titleId).value = '<img src=x onerror=alert(1)> editado';
  if (route === '/users') {
    expect(document.getElementById('senha').value).toBe('');
    expect(document.getElementById('senha').required).toBe(false);
    document.getElementById('email').value = 'editado@example.com';
  }
  sendForm();
  await waitFor(() => table().textContent.includes('editado') && !submit().disabled);
  expect(table().querySelector('img')).toBeNull();
  expect((await request(app).get(route)).body).toHaveLength(1);
  expect(document.getElementById('cancelEditBtn').hidden).toBe(true);

  // Após editar, o próximo envio deve cadastrar outro registro, sem reutilizar o ID.
  for (const [id, value] of Object.entries(fields)) document.getElementById(id).value = value;
  sendForm();
  await waitFor(() => table().querySelectorAll('[data-action="edit"]').length === 2 && !submit().disabled);
  expect((await request(app).get(route)).body).toHaveLength(2);

  table().querySelector('[data-action="edit"]').click();
  await waitFor(() => !document.getElementById('cancelEditBtn').hidden && !submit().disabled);
  document.getElementById('cancelEditBtn').click();
  expect(document.getElementById(titleId).value).toBe('');

  // Cancelar a confirmação não exclui; confirmar exclui uma única vez.
  const modal = dom.window.$('#confirmDeleteModal');
  modal.removeClass('fade');
  table().querySelector('[data-action="delete"]').click();
  modal.modal('hide');
  expect((await request(app).get(route)).body).toHaveLength(2);
  table().querySelector('[data-action="delete"]').click();
  document.getElementById('confirmDeleteBtn').click();
  await waitFor(() => table().querySelectorAll('[data-action="edit"]').length === 1 && !submit().disabled);
  expect((await request(app).get(route)).body).toHaveLength(1);
  expect(document.getElementById('feedback').textContent).toContain('excluído');
  await waitFor(() => document.querySelector('#menu nav'));
  expect(errors).toEqual([]);
});

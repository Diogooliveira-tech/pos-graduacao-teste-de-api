# Testes do laboratório de API

Jest e Supertest exercitam a API local; jsdom simula as telas e suas chamadas HTTP.

Instale as dependências pela raiz do laboratório (`laboratorio-local`):

```powershell
npm install
npm test
```

Depois da instalação, também é possível executar `npm test` nesta pasta. Não é necessário iniciar a aplicação antes.

- `test-users.test.js`: CRUD de usuários, senha, e-mail único e validações.
- `test-recursos.test.js`: atividades, conteúdos, arquivos estáticos e Swagger.
- `test-frontend.test.js`: cadastro, edição, cancelamento e exclusão nas três telas.
- `test-persistencia.test.js`: reabertura do SQLite e compatibilidade com a estrutura antiga.

Os testes de API e de telas usam banco em memória. A verificação de persistência usa um arquivo temporário, removido ao terminar. Seus dados em `backend/database.sqlite` não são alterados.

Para executar somente uma suíte, nesta pasta:

```powershell
npm test -- test-users.test.js
```

Os testes são independentes de uma API externa e podem ser repetidos sem conflito de e-mails. O exemplo antigo com dois caracteres `@` agora é um caso de e-mail inválido (422).

Consulte o [guia da aplicação](../aulas1/crud_clientes_node/README.md) para exemplos de requisições e códigos HTTP.
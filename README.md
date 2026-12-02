# Testes de API da pós-graduação

Exercícios da disciplina e um laboratório completo para executar a aplicação e os testes localmente.

## Laboratório local

A pasta [laboratorio-local](laboratorio-local/README.md) contém frontend, backend Express, SQLite, Swagger e testes Jest/Supertest, com banco isolado para os testes.

```powershell
cd laboratorio-local
npm ci
npm test
npm start
```

Abra <http://localhost:3000> e entre com **admin / admin** (demonstração). Veja o [guia completo](laboratorio-local/aulas1/crud_clientes_node/README.md) para configurar o ambiente e praticar o CRUD.

## Exercícios originais

Os exercícios e comandos existentes continuam na raiz. As duas suítes de teste são executadas separadamente.

```powershell
git clone https://github.com/Diogooliveira-tech/pos-graduacao-teste-de-api
cd pos-graduacao-teste-de-api
npm install
npm test
```

Para executar somente os testes de conteúdo:

```powershell
npm run test:crud_conteudo
```

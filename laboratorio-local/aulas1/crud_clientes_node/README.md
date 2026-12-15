# Laboratório local de testes de API

Versão para estudos do projeto usado na pós-graduação. O repositório já contém o backend; esta versão integra o frontend ao servidor local e corrige os fluxos de cadastro, consulta, edição e exclusão. Não depende da hospedagem da professora.

## Tecnologias

- Frontend: HTML, CSS, JavaScript, Bootstrap 4, jQuery e Axios.
- Backend: Node.js, Express 4 e SQLite (`sqlite3`).
- Documentação: Swagger / OpenAPI, com Swagger UI e swagger-jsdoc.
- Testes: Jest e Supertest; jsdom para exercitar as telas com a API real.

Bootstrap 4 e Express 4 foram mantidos para acompanhar o material do curso. Os arquivos das bibliotecas são servidos localmente após a instalação.

## Instalar e iniciar

Use Node.js e npm. Para uma instalação nova, prefira uma versão LTS suportada, como Node.js 22 ou 24 ([versões oficiais](https://nodejs.org/en/about/previous-releases)). A implementação também foi verificada com o Node.js 20.12.1 disponível neste ambiente.

No terminal do PowerShell, **na pasta `laboratorio-local`**:

```powershell
cd laboratorio-local
npm install
npm start
```

O `package.json` da raiz instala backend e testes usando npm workspaces. Existe um único `package-lock.json`, na raiz. Nas próximas instalações, use `npm ci` para reproduzir as versões desse arquivo.

Abra:

- Aplicação: <http://localhost:3000>
- Swagger: <http://localhost:3000/api-docs/>
- OpenAPI para importar no Postman: <http://localhost:3000/api-docs.json>
- Estado do servidor e banco: <http://localhost:3000/health>

Entre com **admin / admin**, o acesso demonstrativo do curso. Na página inicial, escolha Usuários, Atividades ou Conteúdos.

Mantenha o terminal aberto enquanto usa a aplicação. Para parar, pressione `Ctrl+C`. Para reiniciar automaticamente ao editar o backend:

```powershell
npm run dev
```

Não é necessário Live Server: o próprio Express entrega as páginas e a API na mesma origem. Abra o endereço HTTP, em vez de abrir os arquivos HTML diretamente.

Se estiver em `aulas1/crud_clientes_node`, após instalar pela raiz, também pode usar `npm start`. Dentro de `backend`, `node app.js` continua funcionando.

## Usar o CRUD

1. Preencha o formulário e clique em cadastrar.
2. Use **Editar** para carregar um registro; **Salvar Alterações** atualiza o mesmo ID.
3. **Cancelar edição** limpa o formulário e volta ao cadastro.
4. Use **Excluir** e confirme no diálogo.
5. Erros da API aparecem na própria tela.

Na edição de usuário, deixar a senha em branco mantém a senha atual. Preenchê-la define uma nova senha. O e-mail pode ser alterado, mas não pode pertencer a outro usuário.

## API e exercícios

As rotas e os nomes dos campos originais foram preservados:

| Recurso | Rota | Campos enviados no JSON |
| --- | --- | --- |
| Usuários | `/users` | `nome`, `telefone`, `email`, `senha` |
| Atividades | `/activities` | `titulo`, `descricao` |
| Conteúdos | `/conteudos` | `titulo`, `descricao`, `tipoConteudo`, `conteudo` |

Em cada recurso, use `GET /recurso`, `GET /recurso/:id`, `POST /recurso`, `PUT /recurso/:id` e `DELETE /recurso/:id`.

| Operação | Resposta |
| --- | --- |
| Consultar | `200` |
| Cadastrar | `201` |
| Atualizar | `201` — mantido por compatibilidade com o curso |
| Excluir usuário ou atividade | `204`, sem corpo |
| Excluir conteúdo | `200`, com mensagem |
| Registro inexistente | `404` |
| Campos inválidos, ausentes, extras ou e-mail repetido | `422` |
| ID inválido ou JSON malformado | `400` |
| Falha interna | `500` |

Todos os campos de entrada devem ser textos não vazios. `senha` é obrigatória no cadastro e opcional na atualização; quando enviada, deve ser texto não vazio. O servidor gera `id` e `dataCadastro`: não os envie no corpo. Os e-mails são normalizados e validados; exemplos antigos com dois `@` agora retornam `422`.

Exemplo no PowerShell:

```powershell
$usuario = @{
    nome = "Diogo"
    telefone = "11999999999"
    email = "diogo@example.com"
    senha = "senha-de-estudo"
} | ConvertTo-Json

$criado = Invoke-RestMethod -Uri http://localhost:3000/users -Method Post -ContentType "application/json" -Body $usuario
Invoke-RestMethod -Uri http://localhost:3000/users
Invoke-RestMethod -Uri "http://localhost:3000/users/$($criado.id)"
```

No Postman, importe a URL `http://localhost:3000/api-docs.json`. Ou crie requisições com corpo `raw → JSON` e `Content-Type: application/json`. O Swagger também permite executar as chamadas com **Try it out**.

Sugestões de prática: cadastrar e consultar o ID retornado; tentar repetir um e-mail; enviar senha booleana; editar e verificar que a quantidade de registros não aumentou; excluir e consultar novamente para receber `404`.

## Banco e configurações

Por padrão, os dados ficam em `backend/database.sqlite`, independentemente da pasta usada para iniciar o servidor. As tabelas são criadas automaticamente. O arquivo existente é preservado e não é enviado ao Git.

Para fazer backup, pare o servidor e copie esse arquivo. Para começar uma base separada, configure outro caminho:

```powershell
$env:DB_PATH = "meus-estudos.sqlite"
npm start
```

Caminhos relativos de `DB_PATH` são resolvidos dentro de `backend`; a pasta de destino deve existir. Também são aceitos caminhos absolutos e `:memory:` (dados temporários).

Para usar outra porta:

```powershell
$env:PORT = "3001"
npm start
```

Abra <http://localhost:3001>. Frontend e Swagger usam a mesma origem, sem alterar JavaScript. O servidor escuta em `127.0.0.1` por padrão; `HOST` permite configurar outra interface. As configurações são variáveis de ambiente; não há carregamento automático de `.env`.

Para voltar ao padrão no PowerShell:

```powershell
Remove-Item Env:PORT, Env:DB_PATH -ErrorAction SilentlyContinue
```

## Testes

Na pasta `laboratorio-local`, execute:

```powershell
npm test
```

Não precisa iniciar o servidor antes. As suítes de API e de telas usam SQLite isolado em memória e iniciam uma porta temporária quando necessário. O teste de persistência usa um arquivo temporário, removido ao terminar, para verificar a reabertura do banco e a compatibilidade com a estrutura antiga. Nenhum teste altera seus cadastros.

Os testes cobrem os três CRUDs, senhas, e-mail duplicado inclusive em requisições simultâneas, validação, códigos HTTP, Swagger, arquivos estáticos e os fluxos das telas com jsdom. A simulação de DOM verifica comportamentos; não substitui inspeção visual em navegador.

## Organização

```text
package.json                         Comandos e workspaces
package-lock.json                    Versões reproduzíveis
aulas1/crud_clientes_node/
  backend/
    app.js                           Servidor, API e arquivos públicos
    routes/                          Rotas e validação das entradas
    controller/                      Respostas HTTP
    services/                        Regras de negócio
    model/                           Consultas e inicialização do SQLite
    middleware/                      Validação e tratamento de erros
    docs/openapi.json                Contrato da API
  frontend/
    pages/                           Telas HTML
    js/crud.js                       Comportamento compartilhado dos cadastros
    js/cadastro*.js                   Configuração de cada cadastro
    css/                             Estilos
PRIMEIRO-TEST/                        Jest, Supertest e testes das telas
```

## Escopo do laboratório

O login `admin/admin` é uma demonstração no frontend: não cria sessão e não protege a API. Usuários cadastrados são dados dos exercícios, não contas de acesso. Novas senhas e alterações são armazenadas como hash scrypt e não são retornadas pela API; dados antigos do banco não são reescritos automaticamente.

Esta configuração atende ao uso local para estudos. O `vercel.json` e as páginas institucionais antigas são material do curso; não configuram uma hospedagem do backend SQLite. Para disponibilizar na internet, será necessário definir autenticação e armazenamento persistente no servidor de destino.

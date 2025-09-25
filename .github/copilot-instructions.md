# Copilot Instructions for AI Agents

## Visão Geral da Arquitetura

Este projeto é dividido em dois diretórios principais:
- `frontend/`: Aplicação Angular para interface do usuário.
- `backend/`: API Node.js/Express para lógica de negócios e persistência.

A comunicação entre frontend e backend ocorre via requisições HTTP REST. O backend gerencia autenticação, entidades financeiras e regras de negócio; o frontend consome esses endpoints e apresenta os dados ao usuário.

## Fluxos de Trabalho Essenciais

### Frontend (Angular)
- **Desenvolvimento:**
  - Inicie o servidor local com `ng serve`.
  - Acesse `http://localhost:4200/` para visualizar a aplicação.
- **Build:**
  - Execute `ng build` para gerar artefatos em `dist/`.
- **Testes:**
  - Unitários: `ng test` (Karma).
  - E2E: `ng e2e` (framework não incluído por padrão).
- **Scaffolding:**
  - Gere componentes com `ng generate component nome-componente`.
- **Estrutura:**
  - Componentes em `src/app/components/` seguem padrão de pasta por componente.
  - Serviços em `src/app/services/` centralizam chamadas HTTP e lógica de dados.
  - Guards e interceptors implementam autenticação e controle de acesso.

### Backend (Node.js/Express)
- **Estrutura:**
  - Rotas em `backend/routes/` organizadas por entidade (ex: `despesas.js`, `receitas.js`).
  - Modelos Mongoose em `backend/models/` para persistência MongoDB.
  - Middleware de autenticação em `backend/middleware/auth.js`.
- **Execução:**
  - Inicie o servidor com `node server.js` (pode ser necessário instalar dependências com `npm install`).
- **Padrões:**
  - Rotas RESTful, separação clara entre lógica de negócio (models/middleware) e exposição de endpoints (routes).

## Convenções Específicas
- **Frontend:**
  - Cada componente tem arquivos `.ts`, `.html`, `.css` e `.spec.ts`.
  - Serviços usam `HttpClient` para comunicação com backend.
  - Autenticação via JWT, gerenciada por `auth.service.ts` e `auth.interceptor.ts`.
- **Backend:**
  - Uso de Mongoose para modelagem de dados.
  - Middleware de autenticação obrigatório para rotas protegidas.
  - Estrutura modular: cada entidade tem seu próprio model e rota.

## Integrações e Dependências
- **Frontend:**
  - Angular CLI, Karma para testes, possível framework E2E a ser definido.
- **Backend:**
  - Express, Mongoose, JWT para autenticação.

## Exemplos de Padrões
- Para criar um novo serviço Angular:
  - `ng generate service nome-servico` → coloque em `src/app/services/`.
- Para adicionar uma nova entidade no backend:
  - Crie um model em `backend/models/`, uma rota em `backend/routes/` e registre no `server.js`.

## Arquivos-Chave
- `frontend/src/app/services/auth.service.ts`: lógica de autenticação.
- `frontend/src/app/guards/auth.guard.ts`: proteção de rotas.
- `backend/middleware/auth.js`: validação de token JWT.
- `backend/models/User.js`: modelo de usuário.
- `backend/routes/auth.js`: endpoints de autenticação.

---

**Atualize este documento conforme novas convenções surgirem.**

Para dúvidas ou padrões não documentados, consulte os arquivos de exemplo citados acima.
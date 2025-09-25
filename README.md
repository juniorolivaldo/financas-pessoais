# Finanças Pessoais

Sistema completo para controle de receitas, despesas, bancos e categorias, com autenticação de usuários.

## Tecnologias
- Angular (frontend)
- Node.js + Express (backend)
- MongoDB (persistência)

## Como rodar localmente

### Backend
```bash
cd backend
npm install
node server.js
```

### Frontend
```bash
cd frontend
npm install
ng serve
```

### Novo Frontend (experimental)
```bash
cd frontend2-app
npm install
ng serve
```

Acesse: http://localhost:4200

## Estrutura do Projeto
- `backend/` - API Node.js/Express
- `frontend/` - Angular principal
- `frontend2-app/` - Nova estrutura Angular CLI (em desenvolvimento)

## Funcionalidades
- Cadastro e login de usuário
- CRUD de receitas, despesas, bancos e categorias
- Filtros por período, categoria e banco
- Dashboard de resumo financeiro
- Gráficos por banco e categoria

## CI/CD
- Pipeline GitHub Actions: build e testes automáticos (ver `.github/workflows/node.yml`)

## Branches
- `main` - Produção
- `dev` - Desenvolvimento

## Contribuição
Pull requests são bem-vindos! Abra uma issue para discutir mudanças.

---

Desenvolvido por @juniorolivaldo

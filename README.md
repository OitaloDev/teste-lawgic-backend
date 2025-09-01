# Backend — Lawgic Notificação Judicial (Node.js + Express + Prisma + SQLite)

## Rodando localmente
```bash
cd backend
npm i
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```
API: `http://localhost:4000`

### Endpoints
- `GET /api/health`
- `GET /api/notifications`
- `GET /api/notifications/:id`
- `POST /api/notifications`
- `PUT /api/notifications/:id/notificado`
- `POST /api/notifications/:id/validate`
- `GET /api/forms/:step`
- `GET /api/notifications/:id/form`

Banco: SQLite (`backend/prisma/dev.db`). Campos/validações dos formulários estão na tabela `FormField` (seed).

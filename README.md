# OrgKernel CoreHR MVP Scaffold

This repo now contains a basic working app with a clear frontend/backend split:

- Frontend: React (`apps/web`)
- Backend: Fastify API (`apps/api`)
- Database target: PostgreSQL (mock data currently, schema to be added in KC-73)

## Run locally

1. Install dependencies:
   - `npm install`
2. Optional: start PostgreSQL:
   - `docker compose up -d`
   - `cp apps/api/.env.example apps/api/.env` (or export `DATABASE_URL`)
   - `npm --workspace apps/api run db:generate`
   - `npm --workspace apps/api run db:migrate`
   - `npm --workspace apps/api run db:seed`
3. Start backend:
   - `npm run dev:api`
4. Start frontend (new terminal):
   - `npm run dev:web`

Frontend default URL: `http://localhost:5173`  
Backend default URL: `http://localhost:4000`

Note: if `DATABASE_URL` is not set, the API runs with bundled mock data so the app is still usable.

## Implemented routes

Frontend:
- `/directory`
- `/people/:employeeId`
- `/hierarchies`
- `/analytics/agents`

Backend:
- `GET /health`
- `GET /v1/employees`
- `GET /v1/employees/:employeeId`
- `GET /v1/hierarchies`
- `GET /v1/hierarchies/:hierarchyId/tree`
- `GET /v1/agents`
- `GET /v1/employees/:employeeId/agents`
- `GET /v1/analytics/agent-penetration`
- `GET /v1/analytics/agent-adoption-trend`

## License

This project is licensed under the MIT License. See `LICENSE` for details.

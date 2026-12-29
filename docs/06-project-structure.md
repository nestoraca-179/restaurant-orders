# Estructura del proyecto

```
.
├── AGENTS.md
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── app.ts          # arma Fastify
│   │   │   ├── server.ts       # arranque
│   │   │   ├── migrate.ts
│   │   │   ├── features/       # (futuro) menu, tables, accounts, orders, payments,
│   │   │   │                   #   rates, reviews, reports, staff, restaurants
│   │   │   ├── domain/         # (futuro) estados y montos, sin BD ni HTTP
│   │   │   └── infra/          # (futuro) db, realtime, mail, jobs
│   │   └── test/
│   └── web/src/                # (futuro) diner, waiter, kitchen, manager, admin, shared
├── packages/shared/src/        # esquemas Zod y tipos
├── e2e/                        # (futuro) Playwright
├── openspec/                   # config, specs, changes
├── docs/
├── deploy/                     # Dockerfile, compose, Caddyfile
├── scripts/                    # check-trace.mjs, hook-stop.mjs
├── .github/                    # agents, hooks, workflows
└── .vscode/                    # depuración y tareas
```

Cada carpeta en `features/`: `routes.ts`, `service.ts`, `repository.ts` y sus pruebas. Las carpetas marcadas "futuro" las crea el cambio que las necesite.

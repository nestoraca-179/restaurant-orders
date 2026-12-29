# Harness con GitHub Copilot

| Pieza | Archivo | Función |
|---|---|---|
| Contexto común | `AGENTS.md` | Reglas que Copilot carga siempre |
| Roles | `.github/agents/*.agent.md` | spec-writer, backend, frontend, reviewer |
| Flujo SDD | skills de OpenSpec | `/openspec-propose`, `/openspec-apply-change`, `/openspec-archive-change` |
| Sensor | `npm run verify` | lint, tipos, pruebas, build y trazabilidad |
| Bucle | `.github/hooks/verify.json` (preview en VS Code) | Devuelve el fallo al agente, máximo 3 intentos |
| Barrera final | CI y tu revisión | Nada entra solo a `main` |

```mermaid
flowchart TD
  A[spec-writer: propose] --> B{Apruebas}
  B -- no --> A
  B -- sí --> C[backend]
  C --> D[frontend]
  D --> E{verify}
  E -- rojo --> C
  E -- verde --> F[reviewer]
  F -- hallazgos --> C
  F -- ok --> G[archive y PR]
  G --> H{CI y tu revisión}
  H -- ok --> I[main]
```

- El orquestador eres tú, eligiendo el agente. Sin framework de orquestación ni bucles autónomos.
- Máximo 2 rondas de revisión antes de decidir tú.
- Aprobación humana: spec, migraciones, auth, montos, CI/CD y merge.
- Los hooks ejecutan comandos en tu equipo: revisa cualquier cambio a `.github/hooks` y `scripts/`.

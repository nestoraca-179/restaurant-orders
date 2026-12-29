# Arranque en VS Code

## Instalar
Node 24 LTS (mínimo 22.20), Git, Docker Desktop, VS Code y una suscripción de GitHub Copilot.

## Preparar
Descomprime el kit en una carpeta vacía, ábrela en VS Code, acepta confiar en ella y las extensiones recomendadas. En la terminal:

```
git init
npm ci
npm run verify
git add .
git commit -m "chore: initial kit"
npm install -g @fission-ai/openspec@2.4.2
openspec init --tools github-copilot
```

`openspec init` instala sus skills en `~/.agents/skills` (tu usuario, no el repo). Conserva `openspec/config.yaml`. Reinicia VS Code.

## Ejecutar
- **F5** con la configuración **Full stack**, o `npm run dev:api` y `npm run dev:web` en dos terminales.
- Abre http://localhost:5173: debe mostrar `API: ok`.
- La BD (`Ctrl+Shift+P` → Tasks: Run Task → db: up) aún no se usa; la conecta `base-project`.

## Primer cambio
1. En Copilot Chat (modo Copilot), elige el agente **spec-writer** y escribe `/openspec-propose base-project según docs/04-change-plan.md`.
2. Revisa los archivos en `openspec/changes/base-project/`.
3. Crea la rama: `git switch -c feat/base-project`.
4. Agente **backend**: `/openspec-apply-change base-project`. Luego **frontend** si hay pantallas.
5. Agente **reviewer**: "revisa el cambio".
6. `/openspec-archive-change base-project`, commit y PR.

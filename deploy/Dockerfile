FROM node:24-slim AS build
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0
COPY package*.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci --omit=dev
COPY apps/api/src apps/api/src
COPY apps/api/drizzle apps/api/drizzle
COPY packages/shared/src packages/shared/src
COPY --from=build /app/apps/web/dist apps/web/dist
USER node
CMD ["node", "apps/api/src/server.ts"]

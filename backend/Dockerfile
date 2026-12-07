# Contexto de build: backend/

# --- build: dependências completas, app compilado e Prisma CLI (usado também pelo serviço `migrate`) ---
FROM node:24.22.1-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build

# --- runtime: só dependências de produção, sem root ---
FROM node:24.22.1-alpine AS runtime
ENV NODE_ENV=production PORT=3350 HOST=0.0.0.0
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3350
CMD ["node", "dist/main.js"]

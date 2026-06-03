# ---- build stage: install deps, generate Prisma client, build the SPA ----
FROM node:20-slim AS build
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
# Copy manifests + schema first so the postinstall `prisma generate` has a schema.
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npm run build

# ---- runtime stage ----
FROM node:20-slim
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
# DATABASE_URL / AUTH_SECRET / PORT are provided by the host platform.
# For durable SQLite, point DATABASE_URL at a mounted volume, e.g. file:/data/app.db
COPY --from=build /app ./
EXPOSE 5181
# Sync the schema to the Postgres DB (idempotent), then serve SPA + API.
CMD ["sh", "-c", "npx prisma db push --skip-generate && npm start"]

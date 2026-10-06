# --- BUILD STAGE ---
FROM node:24-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

RUN npm run build

# --- PRODUCTION DEPS ---
FROM node:24-slim AS deps
WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev

# --- PRODUCTION STAGE ---
FROM gcr.io/distroless/nodejs24-debian13 AS runner
WORKDIR /app

USER nonroot

COPY --from=builder /app/dist ./dist
COPY --from=deps /app/node_modules ./node_modules

ENV HOST=0.0.0.0
ENV PORT=3001

CMD ["dist/server/entry.mjs"]

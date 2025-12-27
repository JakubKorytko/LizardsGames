# --- BUILD STAGE ---
FROM node:24-slim AS builder
WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# --- PRODUCTION STAGE ---
FROM gcr.io/distroless/nodejs24-debian13 AS runner
WORKDIR /app

USER nonroot

COPY --from=builder /app ./

# Use -p / --expose instead
# EXPOSE 3001

CMD ["server.js"]
FROM node:24-slim
WORKDIR /app

# Prisma needs openssl to run migrations; Coolify's health check needs curl
RUN apt-get update && apt-get install -y --no-install-recommends openssl curl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate && npm run build

ENV NODE_ENV=production
USER node
EXPOSE 8010

# create or update tables, then start
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]

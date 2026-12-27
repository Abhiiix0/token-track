FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-slim
RUN npm install -g serve@14
COPY --from=build /app/dist/token-track/browser /app
USER node
EXPOSE 3000
# -s sends index.html for Angular routes such as /dashboard
CMD ["serve", "-s", "/app", "-l", "3000"]

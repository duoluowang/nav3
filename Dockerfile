FROM node:20-slim AS builder
WORKDIR /app
COPY package.json ./
COPY server/package.json ./server/package.json
COPY client/package.json ./client/package.json
COPY server/tsconfig.json ./server/tsconfig.json
COPY client/tsconfig.json ./client/tsconfig.json
COPY client/vite.config.ts ./client/vite.config.ts
COPY client/tailwind.config.js ./client/tailwind.config.js
COPY client/postcss.config.js ./client/postcss.config.js
RUN npm install
COPY server ./server
COPY client ./client
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/app/data
COPY server/package.json ./server/package.json
RUN cd server && npm install --omit=dev
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/public ./server/public
COPY --from=builder /app/client/dist ./client/dist
EXPOSE 3000
CMD ["node", "server/dist/index.js"]

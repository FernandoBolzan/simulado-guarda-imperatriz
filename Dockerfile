FROM node:24-alpine
WORKDIR /app
COPY package.json ./
COPY public ./public
COPY server ./server
ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/app/data
VOLUME ["/app/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
CMD ["node", "server/server.mjs"]

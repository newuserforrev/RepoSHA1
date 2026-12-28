FROM node:22.23.2-bookworm-slim

WORKDIR /app
ENV PORT=8080

COPY package.json server.js ./
COPY public/ ./public/

USER node
EXPOSE 8080
CMD ["node", "server.js"]

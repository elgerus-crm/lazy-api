# Two images: `api` with the server, and `web` with Nginx and the web application.

FROM node:24-trixie-slim AS source
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .

FROM source AS api-build
RUN npm run build

FROM source AS web-build
RUN npm run build:web

FROM node:24-trixie-slim AS api
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --omit=dev && npm cache clean --force
# The server checks the entities against openapi.yaml; the examples are for `npm run docker:seed`.
COPY openapi.yaml ./
COPY examples ./examples
COPY models ./models
COPY --from=api-build /app/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=30s --start-interval=1s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]

FROM nginx:1.30-alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /app/dist-web /usr/share/nginx/html
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --start-interval=1s \
  CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1/"]

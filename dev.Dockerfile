# In general changes should be synced with the main `Dockerfile` (excluding the Dynatrace layer)
# This version excludes the Dynatrace layer for building locally
FROM node:26.15.0-alpine3.24@sha256:5ad993aa6dbdfde1ee44f2e9d3cfba127e9985815965d4269b7ade77b54a8392 AS builder

WORKDIR /app
COPY .npmrc ./
COPY package.json ./
COPY package-lock.json ./
RUN npm config get ignore-scripts | grep -q "true" || exit 1
RUN --mount=type=secret,id=node_auth_token \
    if [ -s /run/secrets/node_auth_token ]; then export NODE_AUTH_TOKEN=$(cat /run/secrets/node_auth_token); fi && \
    npm ci --ignore-scripts

COPY tsconfig.json ./
COPY ./@types ./@types
COPY ./src ./src
RUN npm run build && npm ci --ignore-scripts --omit=dev

FROM node:26.15.0-alpine3.24@sha256:5ad993aa6dbdfde1ee44f2e9d3cfba127e9985815965d4269b7ade77b54a8392 AS journey_map_builder

WORKDIR /app/journey-map
COPY journey-map/package.json ./
COPY journey-map/package-lock.json ./
COPY --from=builder app/src ../src
COPY --from=builder app/node_modules ../node_modules
RUN npm ci --ignore-scripts

COPY journey-map/src ./src
COPY journey-map/public ./public
RUN npm run build

FROM node:26.15.0-alpine3.24@sha256:5ad993aa6dbdfde1ee44f2e9d3cfba127e9985815965d4269b7ade77b54a8392 AS final

RUN apk add --no-cache tini

WORKDIR /app
COPY --chown=node:node --from=builder /app/package*.json ./
COPY --chown=node:node --from=builder /app/node_modules/ node_modules
COPY --chown=node:node --from=builder /app/dist/ dist
COPY --chown=node:node --from=journey_map_builder /app/journey-map/public journey-map/public
COPY --chown=node:node docker-entrypoint.sh /docker-entrypoint.sh

ENV NODE_ENV="production"
ENV PORT=3000

EXPOSE $PORT
USER node

ENTRYPOINT ["tini", "--"]
CMD ["/docker-entrypoint.sh"]

FROM node:26.15.0-alpine3.24@sha256:5ad993aa6dbdfde1ee44f2e9d3cfba127e9985815965d4269b7ade77b54a8392 AS builder

WORKDIR /app
COPY .npmrc ./
COPY ./package.json ./package-lock.json  ./
COPY ./src ./src
RUN npm config get ignore-scripts | grep -q "true" || exit 1
RUN --mount=type=secret,id=node_auth_token \
    export NODE_AUTH_TOKEN=$(cat /run/secrets/node_auth_token) && \
    npm ci --ignore-scripts

FROM mcr.microsoft.com/playwright:v1.59.1-noble@sha256:eac9b0a5312cdab40ee8c2429df5bf19bffdccf8f3bf3c42268e173f97541645 AS playwright

WORKDIR /app
RUN chown -R pwuser:pwuser /app

USER pwuser

COPY /playwright.config.ts ./
COPY --from=builder /app/node_modules ./node_modules

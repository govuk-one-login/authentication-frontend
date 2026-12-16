FROM node:26.15.0-alpine3.24@sha256:5ad993aa6dbdfde1ee44f2e9d3cfba127e9985815965d4269b7ade77b54a8392

ENV NODE_ENV "development"
ENV PORT 3000

VOLUME ["/app"]
WORKDIR /app

EXPOSE $PORT

RUN npm config get ignore-scripts | grep -q "true" || exit 1
CMD npm ci --ignore-scripts && npm run test:dev-evironment-variables && npm run copy-assets && npm run dev

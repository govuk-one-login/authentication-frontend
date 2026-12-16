FROM nginx/nginx-unprivileged:1.31.10-alpine@sha256:0b6e0a5899ea3f5f9cb08ffa346501ffce05bc2e7b88f45e1289386667eaaf97

COPY ./service-down/ /usr/share/nginx/html/
COPY ./nginx-fargate.conf /etc/nginx/conf.d/default.conf

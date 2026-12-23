# À construire depuis la racine du repo : docker build -f site/Dockerfile .
FROM node:24-alpine AS site
WORKDIR /app
COPY extension extension
COPY site site
RUN node site/build.mjs
FROM nginx:alpine
COPY --from=site /app/dist/site /usr/share/nginx/html

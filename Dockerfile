# 1) Derleme
FROM node:20-alpine AS derleme
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 2) Yayın: nginx statik dosyaları sunar, /api isteklerini backend'e iletir
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=derleme /app/dist /usr/share/nginx/html
EXPOSE 80

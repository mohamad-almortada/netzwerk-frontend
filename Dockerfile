# --- Build ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# API-URL wird beim Build eingebacken (Vite liest VITE_* zur Build-Zeit).
ARG VITE_API_URL=http://localhost:5094/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# --- Auslieferung ---
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80

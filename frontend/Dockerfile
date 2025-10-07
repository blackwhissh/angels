# Stage 1: Build React app
FROM node:20 AS builder
WORKDIR /app
COPY package*.json ./
COPY . .

RUN npm install --force

# Build arguments for environment variables
ARG VITE_API_URL
ARG VITE_ITEMS_SOCKET_URL
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ITEMS_SOCKET_URL=$VITE_ITEMS_SOCKET_URL

RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
COPY --from=builder /app/dist .
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

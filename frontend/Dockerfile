FROM node:24-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ARG VITE_API_URL=/api
ARG VITE_API_TIMEOUT_MS=30000
ARG VITE_CSRF_COOKIE_NAME=bb_csrf_token
ARG VITE_MAX_EMAIL_RETRIES=3
ARG MAIL_PROVIDER=mock

ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_API_TIMEOUT_MS=${VITE_API_TIMEOUT_MS}
ENV VITE_CSRF_COOKIE_NAME=${VITE_CSRF_COOKIE_NAME}
ENV VITE_MAX_EMAIL_RETRIES=${VITE_MAX_EMAIL_RETRIES}

RUN if [ "$MAIL_PROVIDER" = "mock" ]; then \
      export VITE_MAIL_SIMULATED=true; \
    else \
      export VITE_MAIL_SIMULATED=false; \
    fi; \
    npm run build

FROM nginx:stable-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
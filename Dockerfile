FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY docker-entrypoint.sh /docker-entrypoint.d/40-launcher-config.sh
COPY index.html styles.css script.js config.js /usr/share/nginx/html/

RUN chmod +x /docker-entrypoint.d/40-launcher-config.sh

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

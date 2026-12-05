FROM nginx:alpine

RUN rm -f /etc/nginx/conf.d/default.conf
COPY deploy/coolify/nginx.conf /etc/nginx/conf.d/default.conf
COPY site/*.html site/*.css site/*.js /usr/share/nginx/html/
COPY site/shared/ /usr/share/nginx/html/shared/

EXPOSE 80

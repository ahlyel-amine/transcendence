FROM nginx:1.19.0-alpine

RUN apk update && apk add openssl
COPY ./init.sh /docker-entrypoint-initdb.d/init.sh
COPY ./default.conf /etc/nginx/conf.d/default.conf
RUN chmod +x /docker-entrypoint-initdb.d/init.sh

ENTRYPOINT [ "sh", "-c", "/docker-entrypoint-initdb.d/init.sh" ]

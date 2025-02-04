FROM grafana/grafana:latest
USER root
RUN apk update && apk add openssl
COPY ./init.sh /docker-entrypoint-initdb.d/init.sh
COPY ./grafana.ini /etc/grafana/grafana.ini
COPY ./provisioning/ /etc/grafana/provisioning/
RUN chmod +x /docker-entrypoint-initdb.d/init.sh

ENTRYPOINT [ "bash", "-c", "/docker-entrypoint-initdb.d/init.sh" ]

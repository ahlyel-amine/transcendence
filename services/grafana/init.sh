#!/bin/sh
set -e

CERT_DIR="/usr/share/grafana/cert/"
CERT_FILE="${CERT_DIR}/grafana.crt"
KEY_FILE="${CERT_DIR}/grafana.key"

mkdir -p "$CERT_DIR"
if [ ! -f "$CERT_FILE" ] || [ ! -f "$KEY_FILE" ]; then
    openssl req -x509 -newkey rsa:2048 -days 365 -nodes \
        -keyout "$KEY_FILE" \
        -out "$CERT_FILE" \
        -subj "/CN=GRAFANA"
fi
exec grafana server
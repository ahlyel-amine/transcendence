#!/bin/bash
set -ex

function postgres_ready(){
python << END
import sys
import psycopg2
try:
    conn = psycopg2.connect(
        dbname="${POSTGRES_DB}",
        user="${POSTGRES_USER}",
        password="${POSTGRES_PASSWORD}",
        host="${POSTGRES_HOST}",
        port="${POSTGRES_PORT}"
    )
except psycopg2.OperationalError:
    sys.exit(-1)
sys.exit(0)
END
}

until postgres_ready; do
  >&2 echo "Postgres is unavailable - sleeping"
  sleep 1
done

>&2 echo "Postgres is up - executing command"

python dev.py makemigrations
python dev.py migrate

if [ "$RUN_LEVEL" = "dev" ]; then
    python dev.py loaddata admin
    python dev.py runserver 0.0.0.0:8000
else
    exec daphne -p 8000 -b 0.0.0.0 backend.asgi:application
fi

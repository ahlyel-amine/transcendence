#!/bin/bash

sudo systemctl stop docker
sudo systemctl stop docker.socket


if [ -z "$1" ]; then
    echo "Error: Path argument is required."
    echo "Usage: $0 /path/to/larger/partition"
    exit 1
fi

DOCKER_PATH="$1/docker"
sudo mkdir -p "$DOCKER_PATH"
sudo rsync -aP /var/lib/docker/ "$DOCKER_PATH"
sudo mv /var/lib/docker /var/lib/docker.old
sudo ln -s "$DOCKER_PATH" /var/lib/docker
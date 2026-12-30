#!/bin/bash

# the paths below are relative to the repository
cd "$(dirname "$0")" || exit 1

source ./validate_port.sh
validate_port "$1" || exit 1

docker build \
  -t lizards-games . || exit 1

# A stopped container keeps its name, so remove it before starting a new one.
docker rm -f lizards-games >/dev/null 2>&1

# A network of its own keeps the site apart from the other containers on the host.
docker network inspect lizards-games >/dev/null 2>&1 || docker network create lizards-games >/dev/null || exit 1

docker run \
  --restart unless-stopped \
  --name lizards-games \
  --network lizards-games \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --memory="256m" \
  --cpus="0.5" \
  --pids-limit=100 \
  -e PORT="$1" \
  -e HOST=0.0.0.0 \
  -e NODE_ENV=production \
  -p "127.0.0.1:$1:$1" \
  -d \
  lizards-games
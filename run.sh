#!/bin/bash

source ./validate_port.sh
validate_port "$1" || exit 1

docker build \
  -t lizards-games .

docker run \
  --rm \
  --name lizards-games \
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
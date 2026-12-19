#!/bin/sh
# 배포와 같은 이미지를 로컬 Docker 로 띄우고 e2e 를 돌린 뒤 컨테이너를 지운다.
# Claude 키는 넘기지 않는다 (e2e 에서 비용이 나지 않게, aiTitle 은 null).
set -eu
PORT="${E2E_PORT:-8090}"
NAME="solo-christmas-e2e-$PORT" # 포트별로 따로 — 여러 세션이 동시에 돌려도 서로의 컨테이너를 지우지 않게
IMAGE="solo-christmas:e2e-$PORT"
HEALTH_WAIT_SEC=90

docker build -q -t "$IMAGE" .
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" -p "$PORT:8080" -e PORT=8080 "$IMAGE" >/dev/null
trap 'status=$?; docker rm -f "$NAME" >/dev/null; exit $status' EXIT

i=0
until curl -fs "http://localhost:$PORT/api/health" >/dev/null; do
  i=$((i + 1))
  if [ "$i" -ge "$HEALTH_WAIT_SEC" ]; then
    echo "서버가 ${HEALTH_WAIT_SEC}초 안에 뜨지 않았다" >&2
    docker logs "$NAME" | tail -30 >&2
    exit 1
  fi
  sleep 1
done

E2E_URL="http://localhost:$PORT" npx playwright test "$@"

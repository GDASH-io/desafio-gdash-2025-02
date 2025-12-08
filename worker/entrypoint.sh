#!/bin/sh
# Entry point for worker container
# By default the script will wait for the backend to be reachable before
# starting the worker binary. Set WAIT_FOR_BACKEND=false to skip the wait
# (useful in CI or when the worker can handle transient backend failures).

WAIT_FOR_BACKEND=${WAIT_FOR_BACKEND:-true}
API_URL=${API_URL:-http://backend:3000}

if [ "$WAIT_FOR_BACKEND" = "true" ] || [ "$WAIT_FOR_BACKEND" = "1" ]; then
  echo "Waiting for backend to be reachable at ${API_URL}..."

  # Use POSIX parameter expansion to extract host and port; avoid external tools for portability
  TARGET=${API_URL}
  # strip protocol
  TARGET=${TARGET#http://}
  TARGET=${TARGET#https://}
  # strip path
  TARGET=${TARGET%%/*}

  HOST=${TARGET%%:*}
  PORT=${TARGET##*:}
  if [ "$PORT" = "$HOST" ] || [ -z "$PORT" ]; then
    PORT=3000
  fi

  echo "Probing $HOST:$PORT"
  counter=0
  until curl -sS --connect-timeout 2 "${API_URL}/" >/dev/null 2>&1; do
    counter=$((counter+1))
    if [ $counter -ge 60 ]; then
      echo "Timeout waiting for backend after $counter attempts, continuing anyway..."
      break
    fi
    echo "Backend not ready yet (attempt=$counter) — retrying in 1s..."
    sleep 1
  done
else
  echo "Skipping backend wait (WAIT_FOR_BACKEND=${WAIT_FOR_BACKEND})"
fi

echo "Starting worker binary"
exec ./main

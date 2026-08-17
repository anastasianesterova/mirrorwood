#!/bin/bash
cd "$(dirname "$0")"
python3 -m http.server 8000 &
PID=$!
sleep 1
open "http://localhost:8000"
echo "Mirrorwood V3 is running at http://localhost:8000"
echo "Keep this Terminal window open. Press Control-C to stop."
wait $PID

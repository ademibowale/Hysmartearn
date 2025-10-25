#!/bin/bash
# run_local_dev.sh - automates local seed, start, and smoke verification
set -e
echo "Installing backend dependencies... (ensure you have npm)"
npm install
echo "Running migrations (if any)..."
npm run migrate || true
echo "Seeding database..."
npm run seed
echo "Starting server in background..."
nohup node server.js > server.log 2>&1 &
SERVER_PID=$!
echo "Waiting for server to start..."
sleep 4
echo "Running smoke verification..."
npm run verify-smoke
echo "Smoke verification completed. Tail server log to inspect:"
tail -n 200 server.log
echo "To stop the server: kill $SERVER_PID"

#!/bin/bash
# Quick start script for demo EHR

echo "🏥 Starting Epic EHR Demo Simulator..."
echo ""
echo "Opening demo at: http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Open browser (macOS)
sleep 2 && open "http://localhost:8080" &

# Start Python HTTP server
python3 -m http.server 8080

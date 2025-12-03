#!/bin/bash

# Test backend flow for Yoru Majo
# Set your backend URL here for testing
BACKEND_URL="http://localhost:8080"

echo "=== Testing Backend Flow ==="
echo ""

# Test 1: Health check
echo "1. Health Check:"
curl -s "${BACKEND_URL}/" | jq '.'
echo ""
echo ""

# Test 2: Create session (Normal mode)
echo "2. Creating session (Normal mode):"
SESSION_RESPONSE=$(curl -s -X POST "${BACKEND_URL}/api/session/start" \
  -H "Content-Type: application/json" \
  -d '{"mode": "normal"}')
echo "$SESSION_RESPONSE" | jq '.'

SESSION_ID=$(echo "$SESSION_RESPONSE" | jq -r '.sessionId')
echo ""
echo "Session ID: $SESSION_ID"
echo ""
echo ""

# Test 3: Start round 0
echo "3. Starting round 0:"
ROUND_RESPONSE=$(curl -s -X POST "${BACKEND_URL}/api/round/start" \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\": \"${SESSION_ID}\", \"roundIndex\": 0}")
echo "$ROUND_RESPONSE" | jq '.'
echo ""
echo ""

# Test 4: Check session state
echo "4. Checking session state:"
curl -s "${BACKEND_URL}/api/session/${SESSION_ID}" | jq '.'
echo ""

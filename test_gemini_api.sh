#!/bin/bash

# Test Gemini API directly
API_KEY="AIzaSyBu_7Ar5gdKQLN7UXbXVMtnEGCjsXAuEG8"

echo "Testing Gemini 2.5 Flash API..."
echo "================================"

curl -s "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "contents": [{
      "parts": [{
        "text": "Return this exact JSON and nothing else: {\"test\": \"success\", \"message\": \"Gemini is working!\"}"
      }]
    }],
    "generationConfig": {
      "temperature": 0.5,
      "maxOutputTokens": 100
    }
  }' | jq .

echo ""
echo "================================"
echo "If you see JSON with 'test: success', Gemini API is working!"

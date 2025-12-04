#!/bin/bash
# Test if MCP server starts without errors

echo "🧪 Testing Gemini MCP Server startup..."
echo ""

# Set environment
export PYTHONPATH="/Users/akif/Projects/Yoru_majo"
export GEMINI_API_KEY="AIzaSyBu_7Ar5gdKQLN7UXbXVMtnEGCjsXAuEG8"

# Start server in background
cd /Users/akif/Projects/Yoru_majo/backend
source venv/bin/activate

echo "Starting server..."
timeout 3s python -m backend.mcp_servers.gemini_server 2>&1 &
SERVER_PID=$!

# Wait a bit
sleep 1

# Check if process is running
if ps -p $SERVER_PID > /dev/null 2>&1; then
    echo "✅ Server process is running (PID: $SERVER_PID)"
    echo "✅ Server started successfully!"
    
    # Kill the server
    kill $SERVER_PID 2>/dev/null
    wait $SERVER_PID 2>/dev/null
    
    echo "✅ Server stopped cleanly"
    exit 0
else
    echo "❌ Server process died immediately"
    exit 1
fi

#!/bin/bash
# Comprehensive MCP server test

echo "🧪 Yoru Majo MCP Server Test Suite"
echo "===================================="
echo ""

cd /Users/akif/Projects/Yoru_majo/backend
source venv/bin/activate
export PYTHONPATH="/Users/akif/Projects/Yoru_majo"
export GEMINI_API_KEY="AIzaSyBu_7Ar5gdKQLN7UXbXVMtnEGCjsXAuEG8"

# Test 1: Import test
echo "Test 1: Import Test"
echo "-------------------"
python -c "import backend.mcp_servers.qrng_server; print('✅ QRNG server imports')" || echo "❌ QRNG import failed"
python -c "import backend.mcp_servers.gemini_server; print('✅ Gemini server imports')" || echo "❌ Gemini import failed"
python -c "import backend.mcp_servers.elevenlabs_server; print('✅ ElevenLabs server imports')" || echo "❌ ElevenLabs import failed"
echo ""

# Test 2: QRNG functionality
echo "Test 2: QRNG Functionality"
echo "--------------------------"
python test_qrng_mcp.py 2>&1 | grep -E "(Testing|Success|Error|✅|❌)" || echo "❌ QRNG test failed"
echo ""

# Test 3: Gemini functionality
echo "Test 3: Gemini Functionality"
echo "----------------------------"
python test_gemini_mcp.py 2>&1 | grep -E "(Testing|Success|Error|✅|❌)" || echo "❌ Gemini test failed"
echo ""

# Test 4: ElevenLabs functionality
echo "Test 4: ElevenLabs Functionality"
echo "--------------------------------"
export ELEVENLABS_API_KEY="sk_7d94de177a925f6e476479b244e7274576d9acdab63e4c9c"
python test_elevenlabs_mcp.py 2>&1 | grep -E "(Testing|Success|Error|✅|❌|⚠️)" || echo "❌ ElevenLabs test failed"
echo ""

# Test 5: MCP config validation
echo "Test 5: MCP Config Validation"
echo "------------------------------"
if [ -f ~/.kiro/settings/mcp.json ]; then
    echo "✅ MCP config exists"
    python3 -m json.tool ~/.kiro/settings/mcp.json > /dev/null 2>&1 && echo "✅ MCP config is valid JSON" || echo "❌ MCP config is invalid JSON"
    
    # Check if servers are configured
    grep -q "yoru-majo-qrng" ~/.kiro/settings/mcp.json && echo "✅ QRNG server configured" || echo "❌ QRNG server not configured"
    grep -q "yoru-majo-gemini" ~/.kiro/settings/mcp.json && echo "✅ Gemini server configured" || echo "❌ Gemini server not configured"
    grep -q "yoru-majo-elevenlabs" ~/.kiro/settings/mcp.json && echo "✅ ElevenLabs server configured" || echo "❌ ElevenLabs server not configured"
else
    echo "❌ MCP config not found"
fi
echo ""

echo "===================================="
echo "✅ Test suite complete!"

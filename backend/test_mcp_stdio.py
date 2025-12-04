#!/usr/bin/env python3
"""
Test MCP server via stdio (simulates Kiro IDE connection)
"""
import asyncio
import json
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


async def test_mcp_stdio():
    """Test MCP server via stdio protocol"""
    print("🔌 Testing Gemini MCP Server via stdio...\n")
    
    # Start the MCP server as subprocess
    process = await asyncio.create_subprocess_exec(
        "/Users/akif/Projects/Yoru_majo/backend/venv/bin/python",
        "-m", "backend.mcp_servers.gemini_server",
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
        env={
            **os.environ,
            "PYTHONPATH": "/Users/akif/Projects/Yoru_majo",
            "GEMINI_API_KEY": "AIzaSyBu_7Ar5gdKQLN7UXbXVMtnEGCjsXAuEG8"
        }
    )
    
    print("✅ MCP server process started")
    
    # Send initialize request
    initialize_request = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "initialize",
        "params": {
            "protocolVersion": "2024-11-05",
            "capabilities": {},
            "clientInfo": {
                "name": "test-client",
                "version": "1.0.0"
            }
        }
    }
    
    request_json = json.dumps(initialize_request) + "\n"
    process.stdin.write(request_json.encode())
    await process.stdin.drain()
    
    print("📤 Sent initialize request")
    
    # Read response (with timeout)
    try:
        response_line = await asyncio.wait_for(
            process.stdout.readline(),
            timeout=5.0
        )
        
        if response_line:
            response = json.loads(response_line.decode())
            print(f"📥 Received response: {json.dumps(response, indent=2)[:200]}...")
            
            if "result" in response:
                print("✅ Server initialized successfully!")
            else:
                print(f"❌ Initialization failed: {response}")
        else:
            print("❌ No response received")
    
    except asyncio.TimeoutError:
        print("❌ Timeout waiting for response")
    
    except Exception as e:
        print(f"❌ Error: {e}")
    
    # Check stderr for any errors
    stderr_data = await process.stderr.read()
    if stderr_data:
        stderr_text = stderr_data.decode()
        if stderr_text.strip():
            print(f"\n⚠️ Server stderr:\n{stderr_text}")
    
    # Cleanup
    process.terminate()
    await process.wait()
    
    print("\n✅ Test complete!")


if __name__ == "__main__":
    asyncio.run(test_mcp_stdio())

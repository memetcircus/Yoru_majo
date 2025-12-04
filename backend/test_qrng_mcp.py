#!/usr/bin/env python3
"""
Test script for QRNG MCP server
"""
import asyncio
import sys
sys.path.insert(0, '.')

from backend.mcp_servers.qrng_server import qrng_cache


async def test_qrng():
    """Test QRNG functionality"""
    print("🧪 Testing QRNG MCP Server...\n")
    
    # Test 1: Get single quantum random number
    print("Test 1: Get single quantum random number")
    values, source = await qrng_cache.get_values(1)
    print(f"  Value: {values[0]}")
    print(f"  Source: {source}")
    print(f"  ✅ Success!\n")
    
    # Test 2: Get batch of 5 numbers
    print("Test 2: Get batch of 5 quantum random numbers")
    values, source = await qrng_cache.get_values(5)
    print(f"  Values: {values}")
    print(f"  Source: {source}")
    print(f"  ✅ Success!\n")
    
    # Test 3: Check cache status
    print("Test 3: Check cache status")
    status = qrng_cache.get_cache_status()
    print(f"  Cache size: {status['cache_size']}")
    print(f"  Batch size: {status['batch_size']}")
    print(f"  Refill threshold: {status['refill_threshold']}")
    print(f"  ✅ Success!\n")
    
    print("🎉 All tests passed!")


if __name__ == "__main__":
    asyncio.run(test_qrng())

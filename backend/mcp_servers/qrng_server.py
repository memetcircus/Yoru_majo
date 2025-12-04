#!/usr/bin/env python3
"""
QRNG MCP Server for Yoru Majo
Provides quantum random number generation via ANU QRNG API
"""
import asyncio
import json
import random
import httpx
from typing import List, Tuple
from threading import Lock

from mcp.server import Server
from mcp.types import Tool, TextContent


class QRNGCache:
    """Thread-safe QRNG cache"""
    
    def __init__(self):
        self.endpoint = "https://qrng.anu.edu.au/API/jsonI.php"
        self.cache: List[int] = []
        self.lock = Lock()
        self.batch_size = 100
        self.refill_threshold = 10
    
    async def get_values(self, count: int = 1) -> Tuple[List[int], str]:
        """
        Get quantum random values.
        
        Returns:
            Tuple of (values, source)
        """
        with self.lock:
            # Check if we need to refill
            if len(self.cache) <= self.refill_threshold:
                await self._refill_cache()
            
            # Pop values from cache
            if len(self.cache) >= count:
                values = [self.cache.pop(0) for _ in range(count)]
                return values, "qrng_cache"
            
            # Fallback to pseudo-random
            values = [random.randint(0, 255) for _ in range(count)]
            return values, "pseudo_random_fallback"
    
    async def _refill_cache(self):
        """Refill cache from ANU QRNG API"""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    self.endpoint,
                    params={
                        "type": "uint8",
                        "length": self.batch_size,
                        "size": 1
                    }
                )
                response.raise_for_status()
                data = response.json()
                
                if data.get("success") and "data" in data:
                    new_values = data["data"]
                    self.cache.extend(new_values)
                    print(f"✅ QRNG cache refilled: {len(new_values)} values")
        except Exception as e:
            print(f"⚠️ QRNG refill failed: {e}")
    
    def get_cache_status(self) -> dict:
        """Get current cache status"""
        with self.lock:
            return {
                "cache_size": len(self.cache),
                "batch_size": self.batch_size,
                "refill_threshold": self.refill_threshold
            }


# Initialize cache
qrng_cache = QRNGCache()

# Create MCP server
server = Server("yoru-majo-qrng")


@server.list_tools()
async def list_tools() -> list[Tool]:
    """List available QRNG tools"""
    return [
        Tool(
            name="get_quantum_random",
            description="Get quantum random number(s) from ANU QRNG. Returns values in range 0-255.",
            inputSchema={
                "type": "object",
                "properties": {
                    "count": {
                        "type": "integer",
                        "description": "Number of quantum random values to retrieve",
                        "default": 1,
                        "minimum": 1,
                        "maximum": 100
                    }
                }
            }
        ),
        Tool(
            name="get_quantum_batch",
            description="Get a batch of quantum random numbers. Optimized for bulk requests.",
            inputSchema={
                "type": "object",
                "properties": {
                    "count": {
                        "type": "integer",
                        "description": "Number of values in batch",
                        "default": 10,
                        "minimum": 1,
                        "maximum": 100
                    }
                }
            }
        ),
        Tool(
            name="get_cache_status",
            description="Get current QRNG cache status (size, threshold, etc.)",
            inputSchema={
                "type": "object",
                "properties": {}
            }
        )
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    """Handle tool calls"""
    
    if name == "get_quantum_random":
        count = arguments.get("count", 1)
        values, source = await qrng_cache.get_values(count)
        
        result = {
            "values": values,
            "source": source,
            "count": len(values)
        }
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    elif name == "get_quantum_batch":
        count = arguments.get("count", 10)
        values, source = await qrng_cache.get_values(count)
        
        result = {
            "values": values,
            "source": source,
            "count": len(values),
            "batch": True
        }
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    elif name == "get_cache_status":
        status = qrng_cache.get_cache_status()
        
        return [TextContent(
            type="text",
            text=json.dumps(status, indent=2)
        )]
    
    else:
        raise ValueError(f"Unknown tool: {name}")


async def main():
    """Run the QRNG MCP server"""
    from mcp.server.stdio import stdio_server
    
    async with stdio_server() as (read_stream, write_stream):
        print("🎲 QRNG MCP Server starting...", flush=True)
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options()
        )


if __name__ == "__main__":
    asyncio.run(main())

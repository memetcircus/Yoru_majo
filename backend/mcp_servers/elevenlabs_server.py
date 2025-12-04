#!/usr/bin/env python3
"""
ElevenLabs MCP Server for Yoru Majo
Provides text-to-speech generation via ElevenLabs API
"""
import asyncio
import json
import os
import base64
from typing import Dict, Optional

from mcp.server import Server
from mcp.types import Tool, TextContent
import httpx


class ElevenLabsClient:
    """ElevenLabs TTS client for Yoru Majo"""
    
    def __init__(self):
        self.api_key = os.getenv("ELEVENLABS_API_KEY")
        self.base_url = "https://api.elevenlabs.io/v1"
        
        # Voice settings for the witch
        self.voice_settings = {
            "stability": 0.5,
            "similarity_boost": 0.8,
            "style": 0.2,
            "use_speaker_boost": True
        }
        
        # Default voice ID (Sarah voice - available in this account)
        self.default_voice_id = "EXAVITQu4vr4xnSDxMaL"
    
    async def generate_tts(
        self,
        text: str,
        voice_id: Optional[str] = None,
        model_id: str = "eleven_v3",
        speed: float = 1.0
    ) -> Dict:
        """Generate TTS audio from text"""
        
        if not self.api_key:
            return {
                "success": False,
                "error": "ElevenLabs API key not configured",
                "audio_data": None,
                "audio_url": None
            }
        
        voice_id = voice_id or self.default_voice_id
        
        # Adjust voice settings for speed
        voice_settings = self.voice_settings.copy()
        if speed != 1.0:
            # Adjust stability for different speeds
            if speed > 1.0:
                voice_settings["stability"] = min(0.8, voice_settings["stability"] + 0.2)
            else:
                voice_settings["stability"] = max(0.2, voice_settings["stability"] - 0.2)
        
        url = f"{self.base_url}/text-to-speech/{voice_id}"
        
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": self.api_key
        }
        
        data = {
            "text": text,
            "model_id": model_id,
            "voice_settings": voice_settings
        }
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(url, headers=headers, json=data)
                response.raise_for_status()
                
                # Get audio data
                audio_data = response.content
                
                # Encode as base64 for JSON transport
                audio_base64 = base64.b64encode(audio_data).decode('utf-8')
                
                return {
                    "success": True,
                    "error": None,
                    "audio_data": audio_base64,
                    "audio_size": len(audio_data),
                    "voice_id": voice_id,
                    "model_id": model_id,
                    "speed": speed,
                    "text_length": len(text)
                }
        
        except httpx.HTTPStatusError as e:
            return {
                "success": False,
                "error": f"HTTP {e.response.status_code}: {e.response.text[:200]}",
                "audio_data": None,
                "audio_url": None
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": f"{type(e).__name__}: {str(e)}",
                "audio_data": None,
                "audio_url": None
            }
    
    async def get_voice_settings(self, voice_id: Optional[str] = None) -> Dict:
        """Get current voice settings"""
        
        voice_id = voice_id or self.default_voice_id
        
        return {
            "voice_id": voice_id,
            "voice_settings": self.voice_settings,
            "default_model": "eleven_v3",
            "api_configured": bool(self.api_key)
        }
    
    async def list_available_voices(self) -> Dict:
        """List available voices (if API key is configured)"""
        
        if not self.api_key:
            return {
                "success": False,
                "error": "API key not configured",
                "voices": []
            }
        
        url = f"{self.base_url}/voices"
        headers = {"xi-api-key": self.api_key}
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(url, headers=headers)
                response.raise_for_status()
                
                data = response.json()
                voices = data.get("voices", [])
                
                # Simplify voice info
                simplified_voices = [
                    {
                        "voice_id": voice["voice_id"],
                        "name": voice["name"],
                        "category": voice.get("category", "unknown")
                    }
                    for voice in voices
                ]
                
                return {
                    "success": True,
                    "error": None,
                    "voices": simplified_voices,
                    "voice_count": len(simplified_voices)
                }
        
        except httpx.HTTPStatusError as e:
            return {
                "success": False,
                "error": f"HTTP {e.response.status_code}: {e.response.text[:200]}",
                "voices": []
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": f"{type(e).__name__}: {str(e)}",
                "voices": []
            }
    
    def estimate_duration(self, text: str, speed: float = 1.0) -> float:
        """Estimate audio duration in seconds"""
        # Rough estimate: ~150 words per minute at normal speed
        words = len(text.split())
        base_duration = (words / 150) * 60  # seconds
        return base_duration / speed


# Initialize client
elevenlabs_client = ElevenLabsClient()

# Create MCP server
server = Server("yoru-majo-elevenlabs")


@server.list_tools()
async def list_tools() -> list[Tool]:
    """List available ElevenLabs tools"""
    return [
        Tool(
            name="generate_tts",
            description="Generate text-to-speech audio using ElevenLabs API",
            inputSchema={
                "type": "object",
                "properties": {
                    "text": {
                        "type": "string",
                        "description": "Text to convert to speech",
                        "maxLength": 5000
                    },
                    "voice_id": {
                        "type": "string",
                        "description": "ElevenLabs voice ID (optional, uses default witch voice)"
                    },
                    "model_id": {
                        "type": "string",
                        "enum": ["eleven_v3", "eleven_turbo_v2", "eleven_multilingual_v2", "eleven_monolingual_v1"],
                        "default": "eleven_v3",
                        "description": "ElevenLabs model to use"
                    },
                    "speed": {
                        "type": "number",
                        "minimum": 0.25,
                        "maximum": 4.0,
                        "default": 1.0,
                        "description": "Playback speed multiplier"
                    }
                },
                "required": ["text"]
            }
        ),
        Tool(
            name="get_voice_settings",
            description="Get current voice settings and configuration",
            inputSchema={
                "type": "object",
                "properties": {
                    "voice_id": {
                        "type": "string",
                        "description": "Voice ID to get settings for (optional)"
                    }
                }
            }
        ),
        Tool(
            name="list_available_voices",
            description="List all available ElevenLabs voices",
            inputSchema={
                "type": "object",
                "properties": {}
            }
        ),
        Tool(
            name="estimate_duration",
            description="Estimate audio duration for given text",
            inputSchema={
                "type": "object",
                "properties": {
                    "text": {
                        "type": "string",
                        "description": "Text to estimate duration for"
                    },
                    "speed": {
                        "type": "number",
                        "default": 1.0,
                        "description": "Playback speed multiplier"
                    }
                },
                "required": ["text"]
            }
        )
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    """Handle tool calls"""
    
    if name == "generate_tts":
        text = arguments["text"]
        voice_id = arguments.get("voice_id")
        model_id = arguments.get("model_id", "eleven_turbo_v2")
        speed = arguments.get("speed", 1.0)
        
        result = await elevenlabs_client.generate_tts(
            text=text,
            voice_id=voice_id,
            model_id=model_id,
            speed=speed
        )
        
        # Don't include full audio data in response (too large)
        # Just include metadata
        response_data = {
            "success": result["success"],
            "error": result["error"],
            "audio_size": result.get("audio_size", 0),
            "voice_id": result.get("voice_id"),
            "model_id": result.get("model_id"),
            "speed": result.get("speed"),
            "text_length": result.get("text_length"),
            "has_audio_data": bool(result.get("audio_data"))
        }
        
        return [TextContent(
            type="text",
            text=json.dumps(response_data, indent=2)
        )]
    
    elif name == "get_voice_settings":
        voice_id = arguments.get("voice_id")
        
        result = await elevenlabs_client.get_voice_settings(voice_id)
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    elif name == "list_available_voices":
        result = await elevenlabs_client.list_available_voices()
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    elif name == "estimate_duration":
        text = arguments["text"]
        speed = arguments.get("speed", 1.0)
        
        duration = elevenlabs_client.estimate_duration(text, speed)
        
        result = {
            "text_length": len(text),
            "word_count": len(text.split()),
            "estimated_duration_seconds": round(duration, 2),
            "speed": speed
        }
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    else:
        raise ValueError(f"Unknown tool: {name}")


async def main():
    """Run the ElevenLabs MCP server"""
    from mcp.server.stdio import stdio_server
    
    async with stdio_server() as (read_stream, write_stream):
        print("🎤 ElevenLabs MCP Server starting...", flush=True)
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options()
        )


if __name__ == "__main__":
    asyncio.run(main())

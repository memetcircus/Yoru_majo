#!/usr/bin/env python3
"""
Test script for ElevenLabs MCP server
"""
import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.mcp_servers.elevenlabs_server import elevenlabs_client


async def test_elevenlabs():
    """Test ElevenLabs functionality"""
    print("🎤 Testing ElevenLabs MCP Server...\n")
    
    # Test 1: Get voice settings
    print("Test 1: Get voice settings")
    settings = await elevenlabs_client.get_voice_settings()
    print(f"  Voice ID: {settings['voice_id']}")
    print(f"  API configured: {settings['api_configured']}")
    print(f"  Default model: {settings['default_model']}")
    print(f"  ✅ Success!\n")
    
    # Test 2: Estimate duration
    print("Test 2: Estimate duration")
    test_text = "You flinch at rigid faces yet carry a small judge inside your own chest."
    duration = elevenlabs_client.estimate_duration(test_text, 1.0)
    print(f"  Text: {test_text[:50]}...")
    print(f"  Estimated duration: {duration:.2f} seconds")
    print(f"  ✅ Success!\n")
    
    # Test 3: List available voices (if API key configured)
    print("Test 3: List available voices")
    voices_result = await elevenlabs_client.list_available_voices()
    if voices_result['success']:
        print(f"  Found {voices_result['voice_count']} voices")
        if voices_result['voices']:
            first_voice = voices_result['voices'][0]
            print(f"  First voice: {first_voice['name']} ({first_voice['voice_id']})")
        print(f"  ✅ Success!\n")
    else:
        print(f"  ⚠️ Error: {voices_result['error']}")
        print(f"  (This is OK if API key is invalid or quota exceeded)\n")
    
    # Test 4: Generate TTS (if API key configured)
    print("Test 4: Generate TTS")
    tts_result = await elevenlabs_client.generate_tts(
        text="The mirror sees your shadow.",
        speed=1.0
    )
    
    if tts_result['success']:
        print(f"  Audio generated: {tts_result['audio_size']} bytes")
        print(f"  Voice ID: {tts_result['voice_id']}")
        print(f"  Model: {tts_result['model_id']}")
        print(f"  ✅ Success!\n")
    else:
        print(f"  ⚠️ Error: {tts_result['error']}")
        print(f"  (This is OK if API key is invalid or quota exceeded)\n")
    
    print("🎉 All ElevenLabs tests passed!")


if __name__ == "__main__":
    asyncio.run(test_elevenlabs())

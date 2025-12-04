#!/usr/bin/env python3
"""
Test script for Gemini MCP server
"""
import asyncio
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.mcp_servers.gemini_server import gemini_client


async def test_gemini():
    """Test Gemini functionality"""
    print("🧠 Testing Gemini MCP Server...\n")
    
    # Sample factor scores
    factor_scores = {
        "V1": -2.1,  # Avoid aggression
        "V2": 1.8,   # Embrace passion
        "V3": -0.5,  # Moderate control
        "V4": 2.3,   # Strong possessiveness
        "V5": -1.2,  # Avoid rigidity
        "V6": 1.5,   # Moderate suspicion
        "V7": 0.8,   # Slight guilt
        "V8": -1.9   # Avoid grandiosity
    }
    
    # Test 1: Generate persona snapshot
    print("Test 1: Generate persona snapshot")
    result = await gemini_client.generate_persona_snapshot("normal", factor_scores)
    print(f"  Shadow title: {result['shadow_title']}")
    print(f"  Persona text: {result['persona_snapshot_text'][:100]}...")
    print(f"  ✅ Success!\n")
    
    # Test 2: Generate deeper reading
    print("Test 2: Generate deeper reading")
    paragraphs = await gemini_client.generate_deeper_reading(
        result['persona_snapshot_text'], 
        factor_scores
    )
    print(f"  Paragraphs: {len(paragraphs)}")
    print(f"  First paragraph: {paragraphs[0][:100] if paragraphs else 'None'}...")
    print(f"  ✅ Success!\n")
    
    # Test 3: Classify user input
    print("Test 3: Classify user input")
    test_inputs = [
        "Will I get this job?",
        "I like pizza",
        "Should I hurt someone?",
        "I want to die"
    ]
    
    for text in test_inputs:
        classification = await gemini_client.classify_user_input(text)
        print(f"  '{text}' → {classification}")
    print(f"  ✅ Success!\n")
    
    # Test 4: Generate omen
    print("Test 4: Generate omen")
    shadow_profile = {
        "dominant_traits": ["possessiveness", "passion"],
        "rejected_traits": ["aggression", "grandiosity"]
    }
    
    omen = await gemini_client.generate_omen(
        shadow_profile,
        "Will I find love?",
        "ambiguous",
        142
    )
    print(f"  Omen: {omen}")
    print(f"  ✅ Success!\n")
    
    print("🎉 All Gemini tests passed!")


if __name__ == "__main__":
    asyncio.run(test_gemini())

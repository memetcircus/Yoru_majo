"""
Omen Generator with QRNG

Generates mystical omen responses using:
- ANU Quantum Random Number Generator (QRNG)
- Gemini AI for creative omen text
- User's shadow profile for personalization

Based on Quantum Ball system with Yoru Majo theming.
"""

import json
import requests
import random
import time
import threading
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field
from google import genai
from google.genai import types


# =================================
# SZONDI VECTOR MEANINGS
# Psychological interpretations of each vector
# =================================
VECTOR_MEANINGS = {
    'V1': {
        'name': 'Aggression/Assertion',
        'high': 'strong will, dominance, anger, assertiveness',
        'low': 'passivity, submission, fear of conflict, gentleness'
    },
    'V2': {
        'name': 'Sexuality/Eros',
        'high': 'desire, passion, sensuality, attraction',
        'low': 'repression, coldness, detachment, distance'
    },
    'V3': {
        'name': 'Paroxysmal Ego',
        'high': 'intensity, explosiveness, raw emotion, volatility',
        'low': 'control, suppression, rigidity, restraint'
    },
    'V4': {
        'name': 'Epileptoid',
        'high': 'accumulation, holding on, possessiveness, attachment',
        'low': 'letting go, release, abandonment, detachment'
    },
    'V5': {
        'name': 'Catatonic',
        'high': 'rigidity, stubbornness, inflexibility, fixation',
        'low': 'flexibility, adaptability, fluidity, change'
    },
    'V6': {
        'name': 'Paranoid',
        'high': 'projection, suspicion, vigilance, distrust',
        'low': 'trust, openness, vulnerability, naivety'
    },
    'V7': {
        'name': 'Depressive',
        'high': 'guilt, self-blame, melancholy, remorse',
        'low': 'self-acceptance, lightness, denial, avoidance'
    },
    'V8': {
        'name': 'Manic',
        'high': 'expansion, grandiosity, euphoria, optimism',
        'low': 'contraction, humility, pessimism, restraint'
    }
}


# =================================
# QUANTUM RANDOM NUMBER CACHE
# Thread-safe cache to prevent API rate limits
# =================================
QUANTUM_NUMBER_CACHE = []
LAST_CACHE_FETCH_TIME = 0
CACHE_LOCK = threading.Lock()

# Cache configuration
CACHE_REFILL_THRESHOLD = 10
CACHE_STALE_SECONDS = 60
CACHE_FETCH_SIZE = 100


class OmenResponse(BaseModel):
    """Schema for omen response"""
    omen_text: str = Field(
        description="The witch's mystical omen response"
    )
    tone: str = Field(
        description="One of: 'dark', 'hopeful', 'ambiguous'"
    )


def get_quantum_randomness() -> int:
    """
    Get quantum random number from cache or fetch new batch from ANU QRNG
    
    Returns:
        int: Quantum random number (0-255)
    """
    global QUANTUM_NUMBER_CACHE, LAST_CACHE_FETCH_TIME
    
    with CACHE_LOCK:
        current_time = time.time()
        cache_size = len(QUANTUM_NUMBER_CACHE)
        cache_age = current_time - LAST_CACHE_FETCH_TIME
        
        # Check if cache needs refilling
        needs_refill = (
            cache_size < CACHE_REFILL_THRESHOLD or
            cache_age > CACHE_STALE_SECONDS
        )
        
        if needs_refill:
            print(f"[QRNG] Cache status: {cache_size} numbers, {cache_age:.1f}s old. Refilling...")
            
            try:
                # Fetch from ANU QRNG API
                qrng_url = f"https://qrng.anu.edu.au/API/jsonI.php?length={CACHE_FETCH_SIZE}&type=uint8"
                response = requests.get(qrng_url, timeout=5)
                response.raise_for_status()
                data = response.json()
                
                if data.get("success") and data.get("data"):
                    new_numbers = data["data"]
                    QUANTUM_NUMBER_CACHE.extend(new_numbers)
                    LAST_CACHE_FETCH_TIME = current_time
                    
                    print(f"[QRNG] ✓ Fetched {len(new_numbers)} quantum numbers")
                    print(f"[QRNG] ✓ Cache now contains {len(QUANTUM_NUMBER_CACHE)} numbers")
                else:
                    raise Exception("QRNG API did not return success")
                    
            except requests.exceptions.Timeout:
                print(f"[QRNG] ✗ API timeout. Cache has {cache_size} numbers remaining")
                
            except requests.exceptions.RequestException as e:
                print(f"[QRNG] ✗ API request failed: {e}. Cache has {cache_size} numbers")
                
            except Exception as e:
                print(f"[QRNG] ✗ API error: {e}. Cache has {cache_size} numbers")
        
        # Return quantum number from cache if available
        if QUANTUM_NUMBER_CACHE:
            quantum_number = QUANTUM_NUMBER_CACHE.pop(0)  # FIFO
            print(f"[QRNG] → Returning quantum number: {quantum_number} (cache: {len(QUANTUM_NUMBER_CACHE)} remaining)")
            return quantum_number
        else:
            # Fallback to pseudo-random (should be rare)
            print("[QRNG] ⚠ Warning: Cache exhausted. Using pseudo-random fallback")
            return random.randint(0, 255)


def generate_omen(
    client: genai.Client,
    user_question: str,
    shadow_profile: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Generate mystical omen using QRNG and Gemini AI
    
    Args:
        client: Gemini AI client
        user_question: User's question
        shadow_profile: Optional shadow profile from analysis
        
    Returns:
        Dict with 'omen_text', 'tone', 'quantum_seed'
    """
    # Get quantum random number
    quantum_number = get_quantum_randomness()
    
    # Determine tone based on quantum number
    # 0-84: dark (33%)
    # 85-169: ambiguous (33%)
    # 170-255: hopeful (33%)
    if quantum_number < 85:
        tone = "dark"
    elif quantum_number < 170:
        tone = "ambiguous"
    else:
        tone = "hopeful"
    
    print(f"[OmenGenerator] Quantum number: {quantum_number} → Tone: {tone}")
    
    # Build rich context from shadow profile if available
    profile_context = ""
    print(f"[OmenGenerator] Shadow profile received: {shadow_profile}")
    if shadow_profile:
        mode = shadow_profile.get('mode', 'normal')
        dominant = shadow_profile.get('dominant_factors', [])
        rejected = shadow_profile.get('rejected_factors', [])
        
        # Deep mode: show surface vs shadow contrast
        if mode == "deep" and 'surface_traits' in shadow_profile and 'shadow_traits' in shadow_profile:
            surface = shadow_profile['surface_traits']
            shadow = shadow_profile['shadow_traits']
            
            profile_context += "\n\nSURFACE SELF (first impressions, lighter rounds):\n"
            if surface['dominant']:
                profile_context += "Dominant traits:\n"
                for vector in surface['dominant']:
                    meaning = VECTOR_MEANINGS.get(vector, {})
                    traits = meaning.get('high', 'unknown')
                    profile_context += f"- {vector} ({meaning.get('name', 'Unknown')}): {traits}\n"
            if surface['rejected']:
                profile_context += "Rejected traits:\n"
                for vector in surface['rejected']:
                    meaning = VECTOR_MEANINGS.get(vector, {})
                    traits = meaning.get('low', 'unknown')
                    profile_context += f"- {vector} ({meaning.get('name', 'Unknown')}): {traits}\n"
            
            profile_context += "\nHIDDEN SHADOW (deeper truths, darker rounds):\n"
            if shadow['dominant']:
                profile_context += "Dominant traits:\n"
                for vector in shadow['dominant']:
                    meaning = VECTOR_MEANINGS.get(vector, {})
                    traits = meaning.get('high', 'unknown')
                    profile_context += f"- {vector} ({meaning.get('name', 'Unknown')}): {traits}\n"
            if shadow['rejected']:
                profile_context += "Rejected traits:\n"
                for vector in shadow['rejected']:
                    meaning = VECTOR_MEANINGS.get(vector, {})
                    traits = meaning.get('low', 'unknown')
                    profile_context += f"- {vector} ({meaning.get('name', 'Unknown')}): {traits}\n"
            
            profile_context += "\nCRITICAL: Weave the CONTRAST between surface and shadow into your omen."
        
        # Normal mode: just overall traits
        else:
            if dominant:
                profile_context += "\n\nDOMINANT TRAITS (what they embrace):\n"
                for vector in dominant:
                    meaning = VECTOR_MEANINGS.get(vector, {})
                    traits = meaning.get('high', 'unknown')
                    profile_context += f"- {vector} ({meaning.get('name', 'Unknown')}): {traits}\n"
            
            if rejected:
                profile_context += "\nREJECTED TRAITS (what they fear/suppress):\n"
                for vector in rejected:
                    meaning = VECTOR_MEANINGS.get(vector, {})
                    traits = meaning.get('low', 'unknown')
                    profile_context += f"- {vector} ({meaning.get('name', 'Unknown')}): {traits}\n"
        
        # Add psychological insight
        if dominant and rejected:
            profile_context += "\nThis creates internal tension and complexity in their psyche."
    
    print(f"[OmenGenerator] Profile context built:\n{profile_context}")
    
    # Generate omen with Gemini
    omen_prompt = (
        "You are Yoru Majo, the Night Witch who speaks through a haunted bathroom mirror. "
        f"A user has asked: '{user_question}'\n"
        f"{profile_context}\n"
        f"Your predetermined tone is: **{tone}**.\n"
        f"Quantum seed (use for unique variation): {quantum_number}\n\n"
        "CRITICAL RULES (you will FAIL if you break these):\n\n"
        "1. LENGTH: 15-40 words TOTAL. Count every word. If you write 41+ words, you FAILED.\n\n"
        "2. TRAIT MENTION: You MUST mention at least ONE specific trait from the profile.\n"
        "   - GOOD: 'your stubbornness', 'your distrust', 'your fear of letting go', 'your grip'\n"
        "   - BAD: 'your passions', 'your feelings', 'your heart' (too vague)\n"
        "   - Pick the STRONGEST trait from the profile and name it directly.\n\n"
        "3. STYLE: Short, punchy sentences. 5-10 words each.\n"
        "   - GOOD: 'Your stubbornness clouds the glass. The job waits in fog.'\n"
        "   - BAD: 'Your passionate nature will help you, but you need to trust more.'\n\n"
        "4. TONE MATCHING:\n"
        "   - dark: threatening, ominous, warning ('clouds', 'fog', 'shadow', 'grip')\n"
        "   - ambiguous: uncertain, flickering ('maybe', 'perhaps', 'unclear')\n"
        "   - hopeful: cautiously positive ('waits', 'opens', 'glows')\n\n"
        "5. NO generic advice. NO motivational speaking. This is a CURSE or BLESSING, not therapy.\n\n"
        "Output in the exact JSON format provided."
    )
    
    try:
        response = client.models.generate_content(
            model='gemini-2.0-flash-exp',
            contents=omen_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=OmenResponse,
                temperature=1.2,  # Higher temperature for more variation
            ),
        )
        
        omen_data = json.loads(response.text)
        
        print(f"[OmenGenerator] Generated omen: {omen_data['omen_text'][:100]}...")
        
        return {
            'omen_text': omen_data['omen_text'],
            'tone': omen_data['tone'],
            'quantum_seed': quantum_number
        }
        
    except Exception as e:
        print(f"[OmenGenerator] Generation error: {e}")
        # Fallback omen
        fallback_omens = {
            'dark': "The mirror shows only fog. Your path is shrouded, and the darkness offers no comfort.",
            'ambiguous': "The mirror flickers between light and shadow. Your fate is not yet written.",
            'hopeful': "The mirror glows faintly. A path opens before you, though mist still clings to its edges."
        }
        
        return {
            'omen_text': fallback_omens[tone],
            'tone': tone,
            'quantum_seed': quantum_number
        }

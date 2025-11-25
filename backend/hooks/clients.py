"""
Hook clients for external services.
Implements analysis_hook, omen_hook, and qrng_hook.
"""
import os
import json
import httpx
import random
import logging
from typing import Dict, List, Optional, Tuple
from threading import Lock
from google import genai
from google.genai import types

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class QRNGClient:
    """
    Client for ANU QRNG API with caching.
    Follows qrng_hook.json specification.
    """
    
    def __init__(self):
        self.endpoint = "https://qrng.anu.edu.au/API/jsonI.php"
        self.cache: List[int] = []
        self.lock = Lock()
        self.batch_size = 100
        self.refill_threshold = 10
    
    async def get_values(self, count: int = 1) -> Tuple[List[int], str]:
        """
        Get quantum random values.
        
        Args:
            count: Number of values to retrieve
        
        Returns:
            Tuple of (values, source) where source is one of:
            - "qrng_cache"
            - "qrng_live"
            - "pseudo_random_fallback"
        """
        with self.lock:
            # Check if we need to refill
            if len(self.cache) <= self.refill_threshold:
                await self._refill_cache()
            
            # Pop values from cache
            if len(self.cache) >= count:
                values = [self.cache.pop(0) for _ in range(count)]
                return values, "qrng_cache"
            
            # Fallback to pseudo-random if cache is empty
            values = [random.randint(0, 255) for _ in range(count)]
            return values, "pseudo_random_fallback"
    
    async def _refill_cache(self):
        """Refill the cache from ANU QRNG API."""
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
                    print(f"QRNG cache refilled with {len(new_values)} values")
        except Exception as e:
            print(f"QRNG refill failed: {e}")
            # Don't raise; we'll use fallback when cache is empty


class AnalysisClient:
    """
    Client for analysis_hook.
    Calls Gemini LLM to generate persona snapshot and deeper reading.
    """
    
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.project_id = os.getenv("GOOGLE_PROJECT_ID")
        
        # Initialize Gemini client with new SDK
        if self.api_key:
            self.client = genai.Client(api_key=self.api_key)
            logger.info("Gemini client initialized successfully")
        else:
            self.client = None
            logger.warning("GEMINI_API_KEY not set, using placeholder responses")
    
    async def analyze(
        self,
        mode: str,
        selections: List[Dict],
        factor_scores: Dict[str, float],
        derived_flags: Dict
    ) -> Dict:
        """
        Generate psychological analysis from selections and scores.
        
        Args:
            mode: "normal" or "deep"
            selections: Per-round card selections
            factor_scores: F1-F8 scores
            derived_flags: Contradictions, compensations, etc.
        
        Returns:
            Dictionary with analysis results
        """
        system_prompt = (
            "You are the silent scribe of a haunted mirror ritual, turning Szondi-style "
            "face preferences into a poetic, psychologically coherent reading. You never "
            "sound like a modern clinician; instead, you sound like an old, precise occult "
            "analyst who has watched people repeat the same patterns for centuries. You do "
            "NOT speak as the witch; you are the scribe behind her. Your words will be shown "
            "as text, and part of them (the persona snapshot) will be read aloud by the witch."
        )
        
        user_prompt = f"""You are given a user's card choices across multiple rounds of a Szondi-like test. You must produce both a short card-style persona snapshot (for the player-facing scorecard) and a deeper psychological reading.

Data:
- Mode: {mode}
- Raw selections per round: {json.dumps(selections)}
- Factor scores (F1–F8, normalized -1.0 to 1.0): {json.dumps(factor_scores)}
- Derived flags: {json.dumps(derived_flags)}

Write JSON with the following fields:
1) persona_snapshot_title: short card headline (max 8 words) that the witch can speak, e.g. 'You are tired of false authority.'
2) persona_snapshot_text: one compact paragraph (~90–160 words) in second person ('you'), dark and atmospheric, summarising the main drives, fears, and contradictions. This should feel like a pop-psychology Szondi card, not a diagnostic report. It must be easy to read aloud.
3) witch_voice_summary: very short (30-50 words), dark and ominous summary of the persona_snapshot_text that can be read aloud in ~15 seconds. Must be atmospheric and haunting, like a curse or prophecy. Use second person ('you'). This is what the witch will speak before showing the full scorecard.
4) shadow_title: a short, slightly more technical shadow title (max 6 words) for internal use.
5) reading_paragraphs: a 2–3 paragraph deeper psychological reading (max ~350 words total) in second person, combining:
   - surface pattern (A–C decks)
   - shadow pulls (D–F decks, if present)
   - any contradictions (e.g. 'you reject strict authority but choose it in darkness').
6) ritual_hint: a tiny ritual/action suggestion (1–2 sentences, grounded, not magical, but in occult language).
7) personality_digest: one short paragraph (~60–100 words) summarising the user's pattern for use in the omen prompt.

Style:
- Dark, poetic, but coherent and concrete.
- No diagnosis words, no DSM, no clinical labels.
- Do NOT include the factor names (F1… F8). Work only with their meanings.
- Respond ONLY with valid JSON containing these fields."""
        
        # Use real Gemini API if available
        if self.client:
            try:
                logger.info("Calling Gemini API for analysis")
                
                # Call Gemini with new SDK - use system_instruction like successful project
                response = self.client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=system_prompt,
                        temperature=0.8,
                        top_p=0.95,
                        max_output_tokens=8192,  # Increased from 2048 to allow full response
                    )
                )
                
                # Extract text from response with None checks for all levels
                response_text = None
                if hasattr(response, 'text') and response.text:
                    response_text = response.text
                elif hasattr(response, 'candidates') and response.candidates is not None:
                    # Try to extract from candidates (with None checks for all levels)
                    for candidate in response.candidates:
                        if (hasattr(candidate, 'content') and 
                            candidate.content is not None and 
                            hasattr(candidate.content, 'parts') and 
                            candidate.content.parts is not None):
                            for part in candidate.content.parts:
                                if hasattr(part, 'text') and part.text:
                                    response_text = part.text
                                    break
                        if response_text:
                            break
                
                if not response_text:
                    logger.error(f"No text in response. Response type: {type(response)}, candidates: {getattr(response, 'candidates', 'N/A')}")
                    if hasattr(response, 'prompt_feedback'):
                        logger.error(f"Prompt feedback: {response.prompt_feedback}")
                    raise Exception("Empty response from Gemini - possibly blocked by safety filters")
                
                logger.info(f"Got response text: {len(response_text)} chars")
                
                # Parse JSON from response - handle markdown code blocks
                clean_text = response_text.strip()
                if clean_text.startswith("```json"):
                    clean_text = clean_text[7:]
                if clean_text.startswith("```"):
                    clean_text = clean_text[3:]
                if clean_text.endswith("```"):
                    clean_text = clean_text[:-3]
                clean_text = clean_text.strip()
                
                result = json.loads(clean_text)
                
                # Log if witch_voice_summary is present
                if "witch_voice_summary" in result:
                    logger.info(f"✓ witch_voice_summary present: {len(result['witch_voice_summary'])} chars")
                else:
                    logger.warning("✗ witch_voice_summary MISSING from Gemini response!")
                    logger.warning(f"Response keys: {list(result.keys())}")
                
                # Add factor scores and derived flags
                result["factorScores"] = factor_scores
                result["derivedFlags"] = derived_flags
                
                logger.info("Analysis generated successfully")
                return result
                
            except json.JSONDecodeError as e:
                logger.error(f"Failed to parse Gemini response as JSON: {e}")
                logger.error(f"Response text: {response_text[:500] if response_text else 'N/A'}")
                # Fall through to placeholder
            except Exception as e:
                logger.error(f"Gemini API call failed: {e}")
                import traceback
                logger.error(traceback.format_exc())
                # Fall through to placeholder
        
        # Fallback placeholder response
        logger.warning("Using placeholder analysis response")
        return {
            "shadow_title": "The Watcher in the Mirror",
            "persona_snapshot_title": "You carry others until you vanish",
            "persona_snapshot_text": (
                "You flinch at rigid faces yet carry a small judge inside your own chest. "
                "You keep watch over others' moods, terrified of being the one who fails them. "
                "It is easier to disappear into thought than to admit how much you want someone to stay."
            ),
            "witch_voice_summary": (
                "You carry others until you vanish. The mirror sees your fear of failing them, "
                "and the ghost you become when the weight grows too heavy."
            ),
            "reading_paragraphs": [
                "The mirror sees someone who moves between care and collapse. You present as "
                "watchful, responsible, the one who notices when others are struggling. But "
                "beneath that surface lies exhaustion—a fear that if you stop carrying the weight, "
                "you will be abandoned or blamed.",
                "In the darker rounds, you chose faces that whisper of withdrawal and fantasy. "
                "This is your escape hatch: when the burden becomes too heavy, you disappear "
                "into your own mind rather than ask for help.",
                "The contradiction is sharp: you fear authority but enforce it on yourself. "
                "You want softness but don't trust it. The ritual suggests you are caught "
                "between the caregiver and the ghost."
            ],
            "ritual_hint": (
                "Light a candle and speak aloud one thing you are carrying that is not yours. "
                "Let the flame take it."
            ),
            "personality_digest": (
                "Hypervigilant caregiver energy with strong withdrawal patterns. Fears abandonment "
                "but struggles to ask for support. Contradictory relationship with authority and control."
            ),
            "factorScores": factor_scores,
            "derivedFlags": derived_flags
        }


class OmenClient:
    """
    Client for omen_hook.
    Generates final omen using QRNG + templates + LLM.
    """
    
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.project_id = os.getenv("GOOGLE_PROJECT_ID")
        
        # Initialize Gemini client with new SDK
        if self.api_key:
            self.client = genai.Client(api_key=self.api_key)
            logger.info("Omen client initialized successfully")
        else:
            self.client = None
            logger.warning("GEMINI_API_KEY not set, using template patterns directly")
        
        # Omen templates from yorumajo_interpretation_omen_spec.json
        self.templates = [
            {
                "id": "omen_01",
                "tone": "warning",
                "pattern": "Something you refuse to face will knock twice at your door. If you open too fast, it brands you; if you never open, it rots behind the wood.",
                "weight": 1.0
            },
            {
                "id": "omen_02",
                "tone": "binding",
                "pattern": "You cling to the tired ones and call it love. The mirror says: when you finally drop what you are carrying, something sharp will fall out of your own hands.",
                "weight": 1.0
            },
            {
                "id": "omen_03",
                "tone": "threshold",
                "pattern": "You stand between the strict and the soft, pretending to be neither. The next person who mirrors your worst traits will be the one you cannot easily leave.",
                "weight": 0.8
            },
            {
                "id": "omen_04",
                "tone": "loss",
                "pattern": "The part of you that wants to disappear is already packing. If you ignore its suitcase again, it will choose for you where to vanish.",
                "weight": 0.8
            },
            {
                "id": "omen_05",
                "tone": "choice",
                "pattern": "You think you are choosing faces, but the mirror thinks it is choosing futures. The next 'small' decision you dismiss will not be small.",
                "weight": 1.0
            },
            {
                "id": "omen_06",
                "tone": "mirror-double",
                "pattern": "There is someone who carries your shadow for you. When they finally drop it, the echo will land on your chest instead.",
                "weight": 1.2
            }
        ]
    
    async def generate_omen(
        self,
        shadow_title: str,
        personality_digest: str,
        user_question: str,
        qrng_value: int
    ) -> Dict:
        """
        Generate final omen text.
        
        Args:
            shadow_title: Short shadow title from analysis
            personality_digest: Personality summary from analysis
            user_question: User's free-form question
            qrng_value: Quantum random value (0-255)
        
        Returns:
            Dictionary with omen_text, chosen_template_id, qrng_value_used
        """
        # Select template using QRNG
        template_index = qrng_value % len(self.templates)
        chosen_template = self.templates[template_index]
        
        # Use real Gemini API if available
        if self.client and user_question:
            try:
                logger.info(f"Calling Gemini API for omen generation (template: {chosen_template['id']})")
                
                user_prompt = f"""You are designing a final omen spoken by a haunted mirror witch.

Inputs:
- Shadow title: {shadow_title}
- Short personality digest: {personality_digest}
- User's free-form question: {user_question}
- Omen template: {chosen_template['pattern']}
- Quantum seed info: QRNG value {qrng_value} selected template {chosen_template['id']} (tone: {chosen_template['tone']})

Write:
- A single short omen (max 80 words) that feels like a curse, warning, or difficult blessing.
- It must respect the omen template structure.
- It must feel specific to the user's pattern and question.

Return JSON: {{ "omen_text": "..." }}"""
                
                # Call Gemini with new SDK - no safety settings (let it use defaults)
                response = self.client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.9,
                        top_p=0.95,
                        max_output_tokens=1024,  # Increased from 256 for omen text
                    )
                )
                
                # Extract text from response with None checks for all levels
                response_text = None
                if hasattr(response, 'text') and response.text:
                    response_text = response.text
                elif hasattr(response, 'candidates') and response.candidates is not None:
                    # Try to extract from candidates (with None checks for all levels)
                    for candidate in response.candidates:
                        if (hasattr(candidate, 'content') and 
                            candidate.content is not None and 
                            hasattr(candidate.content, 'parts') and 
                            candidate.content.parts is not None):
                            for part in candidate.content.parts:
                                if hasattr(part, 'text') and part.text:
                                    response_text = part.text
                                    break
                        if response_text:
                            break
                
                if not response_text:
                    logger.error(f"No text in omen response. Response type: {type(response)}, candidates: {getattr(response, 'candidates', 'N/A')}")
                    if hasattr(response, 'prompt_feedback'):
                        logger.error(f"Prompt feedback: {response.prompt_feedback}")
                    raise Exception("Empty response from Gemini - possibly blocked by safety filters")
                
                # Parse JSON from response - handle markdown code blocks
                clean_text = response_text.strip()
                if clean_text.startswith("```json"):
                    clean_text = clean_text[7:]
                if clean_text.startswith("```"):
                    clean_text = clean_text[3:]
                if clean_text.endswith("```"):
                    clean_text = clean_text[:-3]
                clean_text = clean_text.strip()
                
                result = json.loads(clean_text)
                
                logger.info("Omen generated successfully")
                return {
                    "omen_text": result["omen_text"],
                    "chosen_template_id": chosen_template["id"],
                    "qrng_value_used": qrng_value
                }
            except json.JSONDecodeError as e:
                logger.error(f"Failed to parse Gemini omen response as JSON: {e}")
                logger.error(f"Response text: {response_text[:200] if response_text else 'N/A'}")
                # Fall through to template
            except Exception as e:
                logger.error(f"Gemini omen API call failed: {e}")
                import traceback
                logger.error(traceback.format_exc())
                # Fall through to template
        
        # Fallback to template pattern
        logger.info(f"Using template pattern for omen (template: {chosen_template['id']})")
        return {
            "omen_text": chosen_template["pattern"],
            "chosen_template_id": chosen_template["id"],
            "qrng_value_used": qrng_value
        }


# Global instances
qrng_client = QRNGClient()
analysis_client = AnalysisClient()
omen_client = OmenClient()

# Export Gemini client for direct use in omen classification/generation
gemini_client = analysis_client.client if analysis_client.client else None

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
    
    # Vector trait descriptions for LLM
    # CRITICAL: In Szondi logic, NEGATIVE scores mean REJECTION (chose these faces = fear/avoid trait)
    #           POSITIVE scores mean ATTRACTION (rejected these faces = drawn to trait)
    VECTOR_TRAITS = {
        "V1": {
            "name": "Aggression vs Passivity",
            "negative": "avoid aggression, lean toward passivity and submission",  # Chose aggressive faces = fear aggression
            "positive": "embrace aggression, assertion, and dominance"  # Rejected aggressive faces = drawn to aggression
        },
        "V2": {
            "name": "Passion vs Repression",
            "negative": "avoid passion, lean toward restraint and repression",  # Chose passionate faces = fear passion
            "positive": "embrace passionate intensity and desire"  # Rejected passionate faces = drawn to passion
        },
        "V3": {
            "name": "Intensity vs Control",
            "negative": "avoid intensity, lean toward self-control and restraint",  # Chose intense faces = fear intensity
            "positive": "embrace emotional volatility and explosive intensity"  # Rejected intense faces = drawn to intensity
        },
        "V4": {
            "name": "Possessiveness vs Letting Go",
            "negative": "avoid possessiveness, lean toward acceptance and release",  # Chose possessive faces = fear possessiveness
            "positive": "embrace possessiveness and attachment, fear loss and abandonment"  # Rejected possessive faces = drawn to possessiveness
        },
        "V5": {
            "name": "Rigidity vs Flexibility",
            "negative": "avoid rigidity, lean toward flexibility and adaptability",  # Chose rigid faces = fear rigidity
            "positive": "embrace rigid structure and order, crave control"  # Rejected rigid faces = drawn to rigidity
        },
        "V6": {
            "name": "Suspicion vs Trust",
            "negative": "avoid suspicion, lean toward trust and openness",  # Chose suspicious faces = fear suspicion
            "positive": "embrace suspicion, vigilance, and distrust"  # Rejected suspicious faces = drawn to suspicion
        },
        "V7": {
            "name": "Guilt vs Self-Acceptance",
            "negative": "avoid guilt, lean toward self-acceptance and compassion",  # Chose guilty faces = fear guilt
            "positive": "embrace guilt, self-criticism, and harsh self-judgment"  # Rejected guilty faces = drawn to guilt
        },
        "V8": {
            "name": "Grandiosity vs Pessimism",
            "negative": "avoid grandiosity, lean toward pessimism and deflation",  # Chose grandiose faces = fear grandiosity
            "positive": "embrace grandiosity, expansiveness, and optimism"  # Rejected grandiose faces = drawn to grandiosity
        }
    }
    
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
    
    def _format_scores_for_llm(self, scores: Dict[str, float]) -> Dict[str, List[str]]:
        """Convert numeric scores to descriptive text for LLM."""
        very_strong = []
        strong = []
        moderate = []
        balanced = []
        
        for vector, score in scores.items():
            abs_score = abs(score)
            trait = self.VECTOR_TRAITS.get(vector, {})
            name = trait.get("name", vector)
            
            # Determine magnitude
            if abs_score >= 3.0:
                magnitude = "VERY STRONGLY"
            elif abs_score >= 1.5:
                magnitude = "STRONGLY"
            elif abs_score >= 0.5:
                magnitude = "MODERATELY"
            else:
                magnitude = None
            
            # Build description
            if magnitude:
                if score < 0:
                    desc = f"{name} (score: {score:.1f}): They {magnitude} {trait.get('negative', 'lean negative')}"
                else:
                    desc = f"{name} (score: {score:.1f}): They {magnitude} {trait.get('positive', 'lean positive')}"
                
                # Categorize
                if abs_score >= 3.0:
                    very_strong.append(desc)
                elif abs_score >= 1.5:
                    strong.append(desc)
                else:
                    moderate.append(desc)
            else:
                # Balanced
                if abs_score < 0.3:
                    balanced.append(f"{name} (score: {score:.1f}): Nearly balanced")
                else:
                    direction = "slight lean toward " + (trait.get("negative", "negative") if score < 0 else trait.get("positive", "positive"))
                    balanced.append(f"{name} (score: {score:.1f}): Mostly balanced, {direction}")
        
        return {
            "very_strong": very_strong,
            "strong": strong,
            "moderate": moderate,
            "balanced": balanced
        }
    
    def _detect_tensions(self, light_scores: Dict[str, float], dark_scores: Dict[str, float]) -> List[str]:
        """Detect major tensions between surface and shadow."""
        tensions = []
        
        for vector in light_scores.keys():
            light = light_scores.get(vector, 0)
            dark = dark_scores.get(vector, 0)
            
            # Check for opposite signs and both significant
            if (light > 0.8 and dark < -0.8) or (light < -0.8 and dark > 0.8):
                trait = self.VECTOR_TRAITS.get(vector, {})
                name = trait.get("name", vector)
                
                # Determine which trait is surface vs shadow
                if light < 0:
                    surface_trait = trait.get("negative", "negative")
                    shadow_trait = trait.get("positive", "positive")
                else:
                    surface_trait = trait.get("positive", "positive")
                    shadow_trait = trait.get("negative", "negative")
                
                magnitude = "EXTREME" if (abs(light) > 2.0 and abs(dark) > 2.0) else "MAJOR"
                tensions.append(
                    f"{name} (surface {light:.1f} vs shadow {dark:.1f}): {magnitude} CONFLICT - "
                    f"Surface shows {surface_trait}, but shadow {shadow_trait}"
                )
        
        return tensions
    
    async def analyze(
        self,
        mode: str,
        selections: List[Dict],
        factor_scores: Dict[str, float],
        derived_flags: Dict,
        light_scores: Optional[Dict[str, float]] = None,
        dark_scores: Optional[Dict[str, float]] = None
    ) -> Dict:
        """
        Generate psychological analysis from selections and scores.
        
        Args:
            mode: "normal" or "deep"
            selections: Per-round card selections
            factor_scores: F1-F8 scores
            derived_flags: Contradictions, compensations, etc.
            light_scores: Surface scores (A,B,C rounds) for deep mode
            dark_scores: Shadow scores (D,E,F rounds) for deep mode
        
        Returns:
            Dictionary with analysis results
        """
        system_prompt = (
            "You write dark persona snapshots for a haunted mirror ritual. "
            "CRITICAL RULES:\n"
            "1. Use ONLY simple, everyday English words. Pretend you're writing for a 16-year-old.\n"
            "2. NO fancy vocabulary: no 'perceptible', 'discerning', 'counsel', 'resolve', 'yielding'\n"
            "3. Short sentences ONLY. Maximum 15 words per sentence.\n"
            "4. Use concrete images, not abstract concepts.\n"
            "5. Dark and atmospheric but ACCESSIBLE.\n\n"
            "BAD: 'You project an air of deep-seated purpose'\n"
            "GOOD: 'You move with purpose. Something drives you forward.'\n\n"
            "BAD: 'Others perceive you as discerning and measured'\n"
            "GOOD: 'People see someone who watches, who never quite relaxes'\n\n"
            "The persona snapshot will be read aloud. Keep it simple and powerful."
        )
        
        # Build mode-specific prompt
        if mode == "deep" and light_scores and dark_scores:
            # Deep mode: surface vs shadow
            surface_traits = self._format_scores_for_llm(light_scores)
            shadow_traits = self._format_scores_for_llm(dark_scores)
            tensions = self._detect_tensions(light_scores, dark_scores)
            
            traits_section = f"""SCORE SCALE EXPLANATION:
Scores range from -6 to +6. Negative means they chose these faces (embrace the trait), positive means they rejected these faces (avoid the trait).
- Very strong: |score| >= 3.0
- Strong: |score| >= 1.5
- Moderate: |score| >= 0.5
- Weak/Balanced: |score| < 0.5

SURFACE TRAITS (first 3 rounds - lighter faces):

Very Strong:
{chr(10).join('- ' + t for t in surface_traits['very_strong']) if surface_traits['very_strong'] else '(none)'}

Strong:
{chr(10).join('- ' + t for t in surface_traits['strong']) if surface_traits['strong'] else '(none)'}

Moderate:
{chr(10).join('- ' + t for t in surface_traits['moderate']) if surface_traits['moderate'] else '(none)'}

Balanced:
{chr(10).join('- ' + t for t in surface_traits['balanced']) if surface_traits['balanced'] else '(none)'}

SHADOW TRAITS (deeper 3 rounds - darker faces):

Very Strong:
{chr(10).join('- ' + t for t in shadow_traits['very_strong']) if shadow_traits['very_strong'] else '(none)'}

Strong:
{chr(10).join('- ' + t for t in shadow_traits['strong']) if shadow_traits['strong'] else '(none)'}

Moderate:
{chr(10).join('- ' + t for t in shadow_traits['moderate']) if shadow_traits['moderate'] else '(none)'}

Balanced:
{chr(10).join('- ' + t for t in shadow_traits['balanced']) if shadow_traits['balanced'] else '(none)'}

MAJOR TENSIONS (surface vs shadow conflicts):
{chr(10).join('- ' + t for t in tensions) if tensions else '(none - surface and shadow are aligned)'}"""
            
            snapshot_instructions = """Write a persona snapshot that reveals the CONTRAST between surface and shadow.

CRITICAL: Write like you're talking to a friend, not writing an academic paper.

FORBIDDEN WORDS (never use these):
- perceptible, discerning, counsel, resolve, yielding, measured, steadfast
- deep-seated, unguarded, fleeting, keen, vigilant, calculated, profound
- Any word you wouldn't use in everyday conversation

REQUIRED STYLE:
- Simple words only: "see", "watch", "hide", "fear", "want", "cling", "grip"
- Short sentences: 10-15 words maximum
- Concrete: "grip tight", "locked down", "hands clenched", "terrified"
- Dark but clear: "hungry", "desperate", "empty", "afraid"

Focus on surface vs shadow contrast. Use MAJOR TENSIONS.

REQUIRED PATTERN: "You show X. But Y." or "You pretend X. You don't."
- Start with what they show
- Immediately contradict with shadow truth
- Use "The mirror sees..." to reveal hidden truth

FORMAT REQUIREMENTS (STRICT):
- MINIMUM 8 sentences, MAXIMUM 12 sentences
- MINIMUM 120 words, TARGET 130-150 words
- Second person ("you")
- Cover ALL major factors (very strong + strong traits)
- If you write less than 100 words, you FAILED

GOOD EXAMPLE (this is TOO SHORT, yours must be LONGER):
"You show people you can let go. You can't. Your shadow grips tight, terrified someone will leave. You pretend you don't care. You do. The mirror sees you acting calm while your hands stay clenched. [CONTINUE WITH MORE FACTORS...]" """
        
        else:
            # Normal mode: surface only
            surface_traits = self._format_scores_for_llm(factor_scores)
            
            traits_section = f"""SCORE SCALE EXPLANATION:
Scores range from -6 to +6. Negative means they chose these faces (embrace the trait), positive means they rejected these faces (avoid the trait).
- Very strong: |score| >= 3.0
- Strong: |score| >= 1.5
- Moderate: |score| >= 0.5
- Weak/Balanced: |score| < 0.5

SURFACE TRAITS (from their choices):

Very Strong:
{chr(10).join('- ' + t for t in surface_traits['very_strong']) if surface_traits['very_strong'] else '(none)'}

Strong:
{chr(10).join('- ' + t for t in surface_traits['strong']) if surface_traits['strong'] else '(none)'}

Moderate:
{chr(10).join('- ' + t for t in surface_traits['moderate']) if surface_traits['moderate'] else '(none)'}

Weak/Balanced:
{chr(10).join('- ' + t for t in surface_traits['balanced']) if surface_traits['balanced'] else '(none)'}"""
            
            snapshot_instructions = """Write a persona snapshot describing their SURFACE SELF — how they appear, their visible traits, first impressions.

CRITICAL: Write like you're talking to a friend, not writing an academic paper.

FORBIDDEN WORDS (never use these):
- perceptible, discerning, counsel, resolve, yielding, measured, steadfast
- deep-seated, unguarded, fleeting, keen, vigilant, calculated
- Any word you wouldn't use in everyday conversation

REQUIRED STYLE:
- Simple words only: "see", "watch", "hide", "fear", "want", "need"
- Short sentences: 10-15 words maximum
- Concrete: "grip tight", "locked down", "wear like armor"
- Dark but clear: "terrified", "hungry", "desperate", "empty"

FORMAT REQUIREMENTS (STRICT):
- MINIMUM 8 sentences, MAXIMUM 12 sentences
- MINIMUM 120 words, TARGET 130-150 words
- Second person ("you")
- Cover ALL major factors (very strong + strong traits)
- If you write less than 100 words, you FAILED

GOOD EXAMPLE (this is TOO SHORT, yours must be LONGER):
"You keep your distance. People see someone who watches more than they speak. There's something coiled tight inside you, always ready. You don't trust easily. You never quite let your guard down. [CONTINUE WITH MORE FACTORS...]" """
        
        user_prompt = f"""You are writing a persona snapshot for someone who completed a mirror ritual.

{traits_section}

INSTRUCTIONS:
{snapshot_instructions}

Return JSON with these fields:
1) persona_snapshot_title: short headline (max 8 words) that the witch can speak
2) persona_snapshot_text: the snapshot paragraph (8-12 sentences, MINIMUM 120 words, TARGET 130-150 words)
3) witch_voice_summary: very short (30-50 words) dark summary for witch to speak before showing scorecard
4) shadow_title: short technical title (max 6 words) for internal use
5) reading_paragraphs: 2-3 paragraph deeper reading (TARGET 200-250 words total, MAX 280 words)
   - CRITICAL: Do NOT repeat persona_snapshot_text verbatim
   - Do NOT start paragraphs by restating what was already said
   - Jump straight into NEW insights, consequences, and patterns
   - Explain WHY these patterns exist and HOW they affect daily life
   - Use completely different metaphors and imagery
   - Keep language simple and direct (no fancy words)
   - Each paragraph should reveal something the snapshot didn't say
6) ritual_hint: tiny ritual suggestion (1-2 sentences, occult language)
7) personality_digest: short summary (~60-100 words) for omen prompt

Style: Dark, poetic, coherent. No diagnosis, no DSM, no clinical labels. No factor names (V1-V8).

Respond ONLY with valid JSON."""
        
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

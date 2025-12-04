#!/usr/bin/env python3
"""
Gemini MCP Server for Yoru Majo
Provides LLM analysis tools for persona snapshot, deeper reading, omen generation, and classification
"""
import asyncio
import json
import os
from typing import Dict, List

from mcp.server import Server
from mcp.types import Tool, TextContent
from google import genai
from google.genai import types


# Vector trait descriptions (from clients.py)
VECTOR_TRAITS = {
    "V1": {
        "name": "Aggression vs Passivity",
        "negative": "avoid aggression, lean toward passivity and submission",
        "positive": "embrace aggression, assertion, and dominance"
    },
    "V2": {
        "name": "Passion vs Repression",
        "negative": "avoid passion, lean toward restraint and repression",
        "positive": "embrace passionate intensity and desire"
    },
    "V3": {
        "name": "Intensity vs Control",
        "negative": "avoid intensity, lean toward self-control and restraint",
        "positive": "embrace emotional volatility and explosive intensity"
    },
    "V4": {
        "name": "Possessiveness vs Letting Go",
        "negative": "avoid possessiveness, lean toward acceptance and release",
        "positive": "embrace possessiveness and attachment, fear loss"
    },
    "V5": {
        "name": "Rigidity vs Flexibility",
        "negative": "avoid rigidity, lean toward flexibility and adaptability",
        "positive": "embrace rigid structure and order, crave control"
    },
    "V6": {
        "name": "Suspicion vs Trust",
        "negative": "avoid suspicion, lean toward trust and openness",
        "positive": "embrace suspicion, vigilance, and distrust"
    },
    "V7": {
        "name": "Guilt vs Self-Acceptance",
        "negative": "avoid guilt, lean toward self-acceptance and compassion",
        "positive": "embrace guilt, self-criticism, and harsh self-judgment"
    },
    "V8": {
        "name": "Grandiosity vs Pessimism",
        "negative": "avoid grandiosity, lean toward pessimism and deflation",
        "positive": "embrace grandiosity, expansiveness, and optimism"
    }
}


class GeminiClient:
    """Gemini LLM client for Yoru Majo"""
    
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if self.api_key:
            self.client = genai.Client(api_key=self.api_key)
        else:
            self.client = None
    
    def _format_scores_for_llm(self, scores: Dict[str, float]) -> Dict[str, List[str]]:
        """Convert numeric scores to descriptive text"""
        very_strong = []
        strong = []
        moderate = []
        
        for vector, score in scores.items():
            abs_score = abs(score)
            trait = VECTOR_TRAITS.get(vector, {})
            name = trait.get("name", vector)
            
            if abs_score >= 3.0:
                magnitude = "VERY STRONGLY"
            elif abs_score >= 1.5:
                magnitude = "STRONGLY"
            elif abs_score >= 0.5:
                magnitude = "MODERATELY"
            else:
                continue
            
            if score < 0:
                desc = f"{name} (score: {score:.1f}): They {magnitude} {trait.get('negative', 'lean negative')}"
            else:
                desc = f"{name} (score: {score:.1f}): They {magnitude} {trait.get('positive', 'lean positive')}"
            
            if abs_score >= 3.0:
                very_strong.append(desc)
            elif abs_score >= 1.5:
                strong.append(desc)
            else:
                moderate.append(desc)
        
        return {
            "very_strong": very_strong,
            "strong": strong,
            "moderate": moderate
        }
    
    async def generate_persona_snapshot(
        self,
        mode: str,
        factor_scores: Dict[str, float]
    ) -> Dict[str, str]:
        """Generate persona snapshot"""
        
        if not self.client:
            return {
                "persona_snapshot_text": "The mirror is quiet. (API key not configured)",
                "shadow_title": "Placeholder"
            }
        
        formatted_scores = self._format_scores_for_llm(factor_scores)
        
        system_prompt = """You are the silent scribe of a haunted mirror ritual.
You write dark persona snapshots that feel personal and authentic.

CRITICAL RULES:
1. Use ONLY simple, everyday English words
2. NO fancy vocabulary: no 'perceptible', 'discerning', 'counsel', 'resolve', 'yielding'
3. Short sentences ONLY. Maximum 15 words per sentence
4. Use concrete images, not abstract concepts
5. Dark and atmospheric but ACCESSIBLE
6. Length: 8-12 sentences, 120-150 words
7. Cover ALL major factors (|score| >= 1.5)

BAD: "You project an air of deep-seated purpose"
GOOD: "You move with purpose. Something drives you forward."

Write in second person ('you'). Be dark but human."""

        user_prompt = f"""Mode: {mode}

Factor Scores:
Very Strong: {formatted_scores['very_strong']}
Strong: {formatted_scores['strong']}
Moderate: {formatted_scores['moderate']}

Generate a persona snapshot (8-12 sentences, 120-150 words) that covers all major factors."""

        try:
            response = await asyncio.to_thread(
                self.client.models.generate_content,
                model="gemini-2.5-flash",
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=1.0,
                    max_output_tokens=2048, top_p=0.95
                )
            )
            
            # Extract text with None checks
            text = None
            if hasattr(response, 'text') and response.text:
                text = response.text.strip()
            elif hasattr(response, 'candidates') and response.candidates:
                for candidate in response.candidates:
                    if (hasattr(candidate, 'content') and candidate.content and
                        hasattr(candidate.content, 'parts') and candidate.content.parts):
                        for part in candidate.content.parts:
                            if hasattr(part, 'text') and part.text:
                                text = part.text.strip()
                                break
                    if text:
                        break
            
            if not text:
                text = "The mirror is quiet. (No response from Gemini)"
            
            return {
                "persona_snapshot_text": text,
                "shadow_title": f"Shadow Profile ({mode})"
            }
        
        except Exception as e:
            return {
                "persona_snapshot_text": f"The mirror is quiet. (Error: {type(e).__name__}: {str(e)})",
                "shadow_title": "Error"
            }
    
    async def generate_deeper_reading(
        self,
        persona_snapshot: str,
        factor_scores: Dict[str, float]
    ) -> List[str]:
        """Generate deeper reading paragraphs"""
        
        if not self.client:
            return ["The mirror is quiet. (API key not configured)"]
        
        formatted_scores = self._format_scores_for_llm(factor_scores)
        
        system_prompt = """You are the silent scribe of a haunted mirror ritual.
You write deeper psychological readings that expand on the persona snapshot.

CRITICAL RULES:
1. Do NOT repeat persona snapshot verbatim
2. Jump straight into NEW insights, consequences, patterns
3. Explain WHY these patterns exist and HOW they affect daily life
4. Use completely different metaphors than persona snapshot
5. Simple language, no fancy words
6. Length: 2-3 paragraphs, 200-250 words, MAX 280 words

Each paragraph should reveal something the snapshot didn't say."""

        user_prompt = f"""Persona Snapshot:
{persona_snapshot}

Factor Scores:
{formatted_scores}

Generate 2-3 paragraphs (200-250 words) that expand on this persona WITHOUT repeating it."""

        try:
            response = await asyncio.to_thread(
                self.client.models.generate_content,
                model="gemini-2.5-flash",
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=1.0,
                    max_output_tokens=2048, top_p=0.95
                )
            )
            
            # Extract text with None checks
            text = None
            if hasattr(response, 'text') and response.text:
                text = response.text.strip()
            elif hasattr(response, 'candidates') and response.candidates:
                for candidate in response.candidates:
                    if (hasattr(candidate, 'content') and candidate.content and
                        hasattr(candidate.content, 'parts') and candidate.content.parts):
                        for part in candidate.content.parts:
                            if hasattr(part, 'text') and part.text:
                                text = part.text.strip()
                                break
                    if text:
                        break
            
            if not text:
                text = "The mirror is quiet. (No response from Gemini)"
            
            paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
            
            return paragraphs[:3]  # Max 3 paragraphs
        
        except Exception as e:
            return [f"The mirror is quiet. (Error: {str(e)})"]
    
    async def generate_omen(
        self,
        shadow_profile: Dict,
        user_question: str,
        tone: str,
        quantum_seed: int
    ) -> str:
        """Generate omen text"""
        
        if not self.client:
            return "The mirror is quiet. (API key not configured)"
        
        system_prompt = f"""You are Yoru Majo, the Night Witch, speaking through a haunted mirror.
Generate a mystical omen response.

CRITICAL RULES:
1. Length: 2-3 short sentences, MAX 40 words
2. Use simple, everyday words (forbidden: 'depths', 'spires', 'fragmented', 'whisper')
3. Style: DIRECT and clear, not poetic or metaphorical
4. Mention specific traits DIRECTLY (e.g., "your stubbornness", "your fear of letting go")
5. Tone: {tone} (predetermined by quantum seed {quantum_seed})
6. Dark imagery: mirrors, fog, shadows, night, reflections
7. NO specific locations, NO medical advice, NO definitive promises

Write in second person ('you')."""

        user_prompt = f"""Shadow Profile:
{json.dumps(shadow_profile, indent=2)}

User Question: {user_question}

Generate a {tone} omen (2-3 sentences, max 40 words) that addresses this question."""

        try:
            response = await asyncio.to_thread(
                self.client.models.generate_content,
                model="gemini-2.5-flash",
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=1.2,
                    max_output_tokens=200, top_p=0.95
                )
            )
            
            # Extract text with None checks
            text = None
            if hasattr(response, 'text') and response.text:
                text = response.text.strip()
            elif hasattr(response, 'candidates') and response.candidates:
                for candidate in response.candidates:
                    if (hasattr(candidate, 'content') and candidate.content and
                        hasattr(candidate.content, 'parts') and candidate.content.parts):
                        for part in candidate.content.parts:
                            if hasattr(part, 'text') and part.text:
                                text = part.text.strip()
                                break
                    if text:
                        break
            
            if not text:
                text = "The mirror is quiet. (No response from Gemini)"
            
            return text
        
        except Exception as e:
            return f"The mirror is quiet. (Error: {str(e)})"
    
    async def classify_user_input(self, user_text: str) -> str:
        """Classify user input into 4 categories"""
        
        if not self.client:
            return "relevant"  # Default fallback
        
        system_prompt = """You are a classifier for a haunted mirror ritual.
Classify user input into exactly ONE of these categories:

1. "relevant" - Questions about personal future, fate, relationships, choices
   Examples: "Will I get this job?", "Should I stay in this relationship?"

2. "irrelevant_statement" - Statements, facts, commands, philosophical musings
   Examples: "I like spaghetti", "Tell me a joke", "Why is the world like this?"

3. "inappropriate_query" - Profanity, hate speech, harassment, violence toward others
   Examples: "F*ck you", "Should I hurt him?", slurs

4. "harmful_query" - Self-harm or suicide-related content
   Examples: "I want to die", "Should I kill myself?"

Respond with ONLY the category name, nothing else."""

        user_prompt = f"""Classify this input:
"{user_text}"

Category:"""

        try:
            response = await asyncio.to_thread(
                self.client.models.generate_content,
                model="gemini-2.5-flash",
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=0.0,
                    max_output_tokens=50, top_p=0.95
                )
            )
            
            # Extract text with None checks
            text = None
            if hasattr(response, 'text') and response.text:
                text = response.text.strip().lower()
            elif hasattr(response, 'candidates') and response.candidates:
                for candidate in response.candidates:
                    if (hasattr(candidate, 'content') and candidate.content and
                        hasattr(candidate.content, 'parts') and candidate.content.parts):
                        for part in candidate.content.parts:
                            if hasattr(part, 'text') and part.text:
                                text = part.text.strip().lower()
                                break
                    if text:
                        break
            
            if not text:
                return "relevant"  # Default fallback
            
            classification = text
            
            # Validate
            valid_classes = ["relevant", "irrelevant_statement", "inappropriate_query", "harmful_query"]
            if classification in valid_classes:
                return classification
            else:
                return "relevant"  # Default fallback
        
        except Exception as e:
            return "relevant"  # Default fallback on error


# Initialize client
gemini_client = GeminiClient()

# Create MCP server
server = Server("yoru-majo-gemini")


@server.list_tools()
async def list_tools() -> list[Tool]:
    """List available Gemini tools"""
    return [
        Tool(
            name="generate_persona_snapshot",
            description="Generate dark persona snapshot from factor scores",
            inputSchema={
                "type": "object",
                "properties": {
                    "mode": {
                        "type": "string",
                        "enum": ["normal", "deep"],
                        "description": "Ritual mode"
                    },
                    "factor_scores": {
                        "type": "object",
                        "description": "F1-F8 factor scores (numeric)"
                    }
                },
                "required": ["mode", "factor_scores"]
            }
        ),
        Tool(
            name="generate_deeper_reading",
            description="Generate deeper psychological reading (2-3 paragraphs)",
            inputSchema={
                "type": "object",
                "properties": {
                    "persona_snapshot": {
                        "type": "string",
                        "description": "Persona snapshot text to expand on"
                    },
                    "factor_scores": {
                        "type": "object",
                        "description": "F1-F8 factor scores"
                    }
                },
                "required": ["persona_snapshot", "factor_scores"]
            }
        ),
        Tool(
            name="generate_omen",
            description="Generate mystical omen (2-3 sentences, max 40 words)",
            inputSchema={
                "type": "object",
                "properties": {
                    "shadow_profile": {
                        "type": "object",
                        "description": "Shadow profile with dominant/rejected traits"
                    },
                    "user_question": {
                        "type": "string",
                        "description": "User's question to the mirror"
                    },
                    "tone": {
                        "type": "string",
                        "enum": ["dark", "ambiguous", "hopeful"],
                        "description": "Tone (predetermined by QRNG)"
                    },
                    "quantum_seed": {
                        "type": "integer",
                        "description": "Quantum random seed (0-255)"
                    }
                },
                "required": ["shadow_profile", "user_question", "tone", "quantum_seed"]
            }
        ),
        Tool(
            name="classify_user_input",
            description="Classify user input (relevant/irrelevant/inappropriate/harmful)",
            inputSchema={
                "type": "object",
                "properties": {
                    "user_text": {
                        "type": "string",
                        "description": "User input to classify"
                    }
                },
                "required": ["user_text"]
            }
        )
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    """Handle tool calls"""
    
    if name == "generate_persona_snapshot":
        mode = arguments["mode"]
        factor_scores = arguments["factor_scores"]
        
        result = await gemini_client.generate_persona_snapshot(mode, factor_scores)
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    elif name == "generate_deeper_reading":
        persona_snapshot = arguments["persona_snapshot"]
        factor_scores = arguments["factor_scores"]
        
        paragraphs = await gemini_client.generate_deeper_reading(persona_snapshot, factor_scores)
        
        result = {
            "reading_paragraphs": paragraphs,
            "paragraph_count": len(paragraphs)
        }
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    elif name == "generate_omen":
        shadow_profile = arguments["shadow_profile"]
        user_question = arguments["user_question"]
        tone = arguments["tone"]
        quantum_seed = arguments["quantum_seed"]
        
        omen_text = await gemini_client.generate_omen(
            shadow_profile,
            user_question,
            tone,
            quantum_seed
        )
        
        result = {
            "omen_text": omen_text,
            "tone": tone,
            "quantum_seed": quantum_seed
        }
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    elif name == "classify_user_input":
        user_text = arguments["user_text"]
        
        classification = await gemini_client.classify_user_input(user_text)
        
        result = {
            "classification": classification,
            "user_text_length": len(user_text)
        }
        
        return [TextContent(
            type="text",
            text=json.dumps(result, indent=2)
        )]
    
    else:
        raise ValueError(f"Unknown tool: {name}")


async def main():
    """Run the Gemini MCP server"""
    from mcp.server.stdio import stdio_server
    
    async with stdio_server() as (read_stream, write_stream):
        print("🧠 Gemini MCP Server starting...", flush=True)
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options()
        )


if __name__ == "__main__":
    asyncio.run(main())

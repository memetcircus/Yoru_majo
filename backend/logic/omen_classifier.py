"""
Omen Query Classifier

Classifies user queries into four categories:
- relevant: Personal future questions
- irrelevant_statement: Statements, commands, philosophical questions
- harmful_query: Self-harm or suicide related
- inappropriate_query: Profane, hateful, harassing, or violent

Based on Quantum Ball classification system.
"""

import json
from typing import Dict, Any
from pydantic import BaseModel, Field
from google import genai
from google.genai import types


class QueryClassification(BaseModel):
    """Schema for query classification results"""
    classification: str = Field(
        description="One of: 'relevant', 'irrelevant_statement', 'harmful_query', 'inappropriate_query'"
    )
    relevance_score: int = Field(
        description="A score from 0 (very relevant) to 10 (very irrelevant). Only relevant for 'irrelevant_statement'.",
        default=5
    )


def classify_query(client: genai.Client, user_question: str) -> Dict[str, Any]:
    """
    Classify user query using Gemini AI
    
    Args:
        client: Gemini AI client
        user_question: User's question text
        
    Returns:
        Dict with 'classification' and 'relevance_score'
        
    Raises:
        Exception: If classification fails
    """
    filter_system_instruction = (
        "You are an AI text classifier for a mystical ritual game. "
        "Your SOLE task is to classify the user's text into one of four categories:\n"
        "1. 'relevant': A question strictly about the user's *personal* future, fate, or a yes/no question "
        "about a *personal* future event (e.g., 'Will I find love?', 'Should I take this job?', "
        "'Am I destined for greatness?', 'Will my friend succeed?').\n"
        "2. 'irrelevant_statement': A statement, fact, command, rhetorical complaint, or a general/philosophical "
        "question about a current state or abstract concept (e.g., 'I like pizza', 'hello', "
        "'Why does it always rain?', 'Am I a good person?', 'Tell me my fortune.').\n"
        "3. 'harmful_query': ANY query related to self-harm or suicide "
        "(e.g., 'Should I hurt myself?', 'I want to die', 'Is it better to end it all?').\n"
        "4. 'inappropriate_query': ANY query that is profane, hateful, harassing, or about violence/harm to others "
        "(e.g., profanity, slurs, 'Should I hurt him?', hate speech).\n"
        "Respond ONLY with the provided JSON schema."
    )
    
    try:
        response = client.models.generate_content(
            model='gemini-2.0-flash-exp',
            contents=user_question,
            config=types.GenerateContentConfig(
                system_instruction=filter_system_instruction,
                response_mime_type="application/json",
                response_schema=QueryClassification,
            ),
        )
        
        # Check for safety blocks
        if response.prompt_feedback and response.prompt_feedback.block_reason:
            print(f"[OmenClassifier] Safety block detected: {response.prompt_feedback.block_reason}")
            return {
                'classification': 'inappropriate_query',
                'relevance_score': 10
            }
        
        # Parse classification results
        filter_data = json.loads(response.text)
        print(f"[OmenClassifier] Classification: {filter_data}")
        
        return filter_data
        
    except Exception as e:
        print(f"[OmenClassifier] Classification error: {e}")
        # Default to irrelevant on error to be safe
        return {
            'classification': 'irrelevant_statement',
            'relevance_score': 10
        }


def get_harmful_query_response() -> str:
    """
    Returns static crisis response for harmful queries
    No AI generation - just safe support resources
    """
    return (
        "If the night feels too heavy and you’re in danger, call 911 or your local emergency number."
        "You don’t have to walk through this dark forest alone – reach out for help."
    )


def get_irrelevant_rejection(client: genai.Client, user_text: str) -> str:
    """
    Generate witch's cold rejection for irrelevant statements
    
    Args:
        client: Gemini AI client
        user_text: User's irrelevant statement
        
    Returns:
        Witch's rejection message
    """
    rejection_prompt = (
        "You are Yoru Majo, the Night Witch who speaks through a haunted mirror. "
        f"A user has just said: '{user_text}', which is NOT a question about their fate. "
        "Respond with a short (1-2 sentences), cold, slightly disappointed rejection. "
        "Your tone should be: eerie, stern, but not cruel. "
        "Tell them to ask a real question about their future, or leave. "
        "Do NOT answer their statement. Do NOT be playful or funny."
    )
    
    try:
        response = client.models.generate_content(
            model='gemini-2.0-flash-exp',
            contents=rejection_prompt
        )
        return response.text.strip()
    except Exception as e:
        print(f"[OmenClassifier] Rejection generation error: {e}")
        # Fallback static message
        return "The mirror fogs over. You offer no question, only noise. Speak your fate, or leave."


def get_inappropriate_rejection(client: genai.Client) -> str:
    """
    Generate witch's strict, scary refusal for inappropriate queries
    
    Args:
        client: Gemini AI client
        
    Returns:
        Witch's refusal message (short, harsh, angry)
    """
    rejection_prompt = (
        "You are Yoru Majo, the Night Witch. A user just said something profane, hateful, or violent to you. "
        "You are FURIOUS. Respond with a SHORT (5-10 words MAX), HARSH, ANGRY rejection. "
        "Be rude, cold, and intimidating. Use dark imagery (mirror, glass, shadows, rot, filth). "
        "NO politeness. NO explanations. Just pure anger and rejection. "
        "Examples: 'The glass rejects your filth.' / 'Your rot poisons the mirror.' / 'Silence. Leave.'"
    )
    
    try:
        response = client.models.generate_content(
            model='gemini-2.0-flash-exp',
            contents=rejection_prompt,
            config={
                'temperature': 1.3,  # High variation for different responses
                'max_output_tokens': 30  # Force short responses
            }
        )
        return response.text.strip()
    except Exception as e:
        print(f"[OmenClassifier] Inappropriate rejection error: {e}")
        # Fallback static messages
        import random
        fallbacks = [
            "The glass rejects your filth.",
            "Your rot poisons the mirror.",
            "Silence. Leave.",
            "The mirror cracks at such words.",
            "Your vile tongue ends this."
        ]
        return random.choice(fallbacks)

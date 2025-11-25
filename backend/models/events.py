"""
Event models for Yoru Majo game core.
Follows yorumajo_game_core_spec.json events structure.
"""
from typing import Optional, Literal, List, Dict, Any
from pydantic import BaseModel


class StartSessionRequest(BaseModel):
    """Request to start a new ritual session."""
    mode: Literal["normal", "deep"]


class StartSessionResponse(BaseModel):
    """Response after starting a session."""
    sessionId: str
    mode: Literal["normal", "deep"]
    currentRoundIndex: int
    deckId: str
    cardIds: List[str]


class RoundStartRequest(BaseModel):
    """Request to start a new round."""
    sessionId: str
    roundIndex: int


class RoundStartResponse(BaseModel):
    """Response when a round starts."""
    deckId: str
    cardIds: List[str]
    phase: Literal["fear", "closer"]


class CardSelectRequest(BaseModel):
    """Request to select a card (fear or closer)."""
    sessionId: str
    roundIndex: int
    cardId: str


class CardSelectResponse(BaseModel):
    """Response after card selection."""
    updatedRound: Dict[str, Any]
    phaseComplete: bool
    roundComplete: bool = False


class RoundCompleteRequest(BaseModel):
    """Request to complete a round."""
    sessionId: str
    roundIndex: int


class RoundCompleteResponse(BaseModel):
    """Response after round completion."""
    vectorScores: Dict[str, float]
    isFinalRound: bool


class TestCompleteResponse(BaseModel):
    """Response after all rounds are complete."""
    vectorScores: Dict[str, float]
    analysisResult: Dict[str, Any]
    mode: Literal["normal", "deep"]
    lightScores: Optional[Dict[str, float]] = None  # Light rounds (A, B, C) contribution
    darkScores: Optional[Dict[str, float]] = None   # Dark rounds (D, E, F) contribution


class FreeQuestionRequest(BaseModel):
    """Request to submit a free-form question."""
    sessionId: str
    question: str
    classification: Literal["relevant", "irrelevant_statement", "inappropriate_query", "harmful_query"]


class FreeQuestionResponse(BaseModel):
    """Response to a free question."""
    route: Literal["omen", "irrelevant_rejection", "inappropriate_rejection", "crisis_support"]
    omen: Optional[Dict[str, Any]] = None
    safetyResponse: Optional[str] = None


# =================================
# OMEN ENDPOINT MODELS
# =================================

class OmenAskRequest(BaseModel):
    """Request to ask the mirror a question (with classification + omen generation)"""
    sessionId: str
    question: str
    attemptNumber: int = 1  # 1 or 2 (for retry logic)


class OmenAskResponse(BaseModel):
    """Response from the mirror"""
    classification: Literal["relevant", "irrelevant_statement", "inappropriate_query", "harmful_query"]
    response_text: str  # Omen text or rejection message
    tone: Optional[str] = None  # For relevant: 'dark', 'ambiguous', 'hopeful'
    quantum_seed: Optional[int] = None  # For relevant: QRNG value
    allow_retry: bool = False  # True if user can ask again (irrelevant/inappropriate on first attempt)

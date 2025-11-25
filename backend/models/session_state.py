"""
Session state models for Yoru Majo game core.
Follows yorumajo_game_core_spec.json sessionState.fields structure.
"""
from typing import List, Dict, Optional, Literal
from pydantic import BaseModel, Field


class CardSelection(BaseModel):
    """A single card selection with its tag (fear or closer)."""
    cardId: str
    tag: Literal["fear", "closer"]


class RoundData(BaseModel):
    """Data for a single round of the ritual."""
    roundIndex: int
    deckId: str  # A, B, C, D, E, or F
    fearSelections: List[str] = Field(default_factory=list)
    closerSelections: List[str] = Field(default_factory=list)
    phase: Literal["fear", "closer", "complete"] = "fear"


class VectorScores(BaseModel):
    """Scores for vectors V1-V8 with light/dark breakdown."""
    V1: float = 0.0
    V2: float = 0.0
    V3: float = 0.0
    V4: float = 0.0
    V5: float = 0.0
    V6: float = 0.0
    V7: float = 0.0
    V8: float = 0.0
    
    # Breakdown for deep mode analysis
    light_scores: Optional[Dict[str, float]] = None
    dark_scores: Optional[Dict[str, float]] = None


class ShadowProfile(BaseModel):
    """Structured shadow interpretation built from vectorScores."""
    dominantFactors: List[str] = Field(default_factory=list)
    rejectedFactors: List[str] = Field(default_factory=list)
    contradictions: List[str] = Field(default_factory=list)
    compensations: List[str] = Field(default_factory=list)
    surfaceVsShadowTension: Optional[str] = None


class SessionState(BaseModel):
    """
    Complete session state for a ritual run.
    Follows yorumajo_game_core_spec.json sessionState structure.
    """
    sessionId: str
    mode: Literal["normal", "deep"]
    currentRoundIndex: int = 0
    rounds: List[RoundData] = Field(default_factory=list)
    vectorScores: VectorScores = Field(default_factory=VectorScores)
    shadowProfile: Optional[ShadowProfile] = None
    
    # Shuffled card orders for each deck (randomized per session)
    shuffledCardOrders: Dict[str, List[str]] = Field(default_factory=dict)
    
    # Analysis results (populated after testCompleted)
    personaSnapshotTitle: Optional[str] = None
    personaSnapshotText: Optional[str] = None
    witchVoiceSummary: Optional[str] = None
    readingParagraphs: Optional[List[str]] = None
    ritualHint: Optional[str] = None
    personalityDigest: Optional[str] = None
    
    # Free question and omen
    freeQuestion: Optional[str] = None
    omenSeed: Optional[int] = None
    omenText: Optional[str] = None

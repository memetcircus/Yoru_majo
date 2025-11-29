"""
Yoru Majo – Game Core Backend
FastAPI application implementing the ritual game logic.
"""
import os
import uuid
import logging
from typing import Dict, Optional
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from google.cloud import firestore

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from models.events import (
    StartSessionRequest, StartSessionResponse,
    RoundStartRequest, RoundStartResponse,
    CardSelectRequest, CardSelectResponse,
    RoundCompleteRequest, RoundCompleteResponse,
    TestCompleteResponse,
    FreeQuestionRequest, FreeQuestionResponse,
    OmenAskRequest, OmenAskResponse
)
from models.session_state import SessionState, RoundData
from logic.scoring import compute_vector_scores, derive_flags
from logic.profile_builder import build_shadow_profile
from logic.omen_classifier import classify_query, get_harmful_query_response, get_irrelevant_rejection, get_inappropriate_rejection
from logic.omen_generator import generate_omen
from hooks.clients import qrng_client, analysis_client, omen_client, gemini_client

# Load environment variables
load_dotenv()

# Initialize FastAPI
app = FastAPI(
    title="Yoru Majo Game Core",
    description="Backend for Yoru Majo haunted mirror ritual",
    version="0.2.0"
)

# CORS middleware for frontend
# Strict CORS configuration - only allow known origins and required methods/headers
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3003",  # Current dev port
    "http://localhost:5173",  # Vite default port
    "https://yoru-majo-mainproject.web.app",
    "https://yoru-majo-mainproject.firebaseapp.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,  # Set True ONLY if you send cookies/Authorization with credentials:'include'
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],  # Add/remove headers you truly use
    max_age=3600,  # Cache preflight responses for 1 hour
)

# Initialize in-memory storage (always available as fallback)
sessions: Dict[str, SessionState] = {}

# Initialize Firestore client
try:
    db = firestore.Client()
    sessions_ref = db.collection(os.getenv("FIRESTORE_COLLECTION", "sessions"))
    use_firestore = True
    logger.info("Firestore client initialized successfully")
except Exception as e:
    logger.warning(f"Firestore initialization failed: {e}. Using in-memory storage.")
    db = None
    sessions_ref = None
    use_firestore = False

# Session TTL configuration
SESSION_TTL_MINUTES = int(os.getenv("SESSION_TTL_MINUTES", "60"))


# Helper functions for session storage
def save_session(session: SessionState) -> None:
    """Save session to Firestore or in-memory storage."""
    if use_firestore and sessions_ref:
        try:
            # Add timestamp for TTL
            session_dict = session.dict()
            session_dict["_created_at"] = firestore.SERVER_TIMESTAMP
            session_dict["_expires_at"] = datetime.utcnow() + timedelta(minutes=SESSION_TTL_MINUTES)
            
            sessions_ref.document(session.sessionId).set(session_dict)
            logger.info(f"Session {session.sessionId} saved to Firestore")
        except Exception as e:
            logger.error(f"Failed to save session to Firestore: {e}")
            # Fallback to in-memory
            sessions[session.sessionId] = session
    else:
        sessions[session.sessionId] = session


def get_session(session_id: str) -> Optional[SessionState]:
    """Retrieve session from Firestore or in-memory storage."""
    if use_firestore and sessions_ref:
        try:
            doc = sessions_ref.document(session_id).get()
            if doc.exists:
                data = doc.to_dict()
                
                # Check if expired - skip comparison for now, just remove the fields
                # The TTL will be handled by Firestore TTL policy if configured
                # expires_at = data.get("_expires_at")
                # if expires_at and expires_at < datetime.utcnow():
                #     logger.info(f"Session {session_id} expired, deleting")
                #     sessions_ref.document(session_id).delete()
                #     return None
                
                # Remove internal fields
                data.pop("_created_at", None)
                data.pop("_expires_at", None)
                
                return SessionState(**data)
            else:
                logger.warning(f"Session {session_id} not found in Firestore")
                return None
        except Exception as e:
            logger.error(f"Failed to retrieve session from Firestore: {e}")
            # Fallback to in-memory
            return sessions.get(session_id)
    else:
        return sessions.get(session_id)


def delete_session(session_id: str) -> None:
    """Delete session from Firestore or in-memory storage."""
    if use_firestore and sessions_ref:
        try:
            sessions_ref.document(session_id).delete()
            logger.info(f"Session {session_id} deleted from Firestore")
        except Exception as e:
            logger.error(f"Failed to delete session from Firestore: {e}")
    else:
        sessions.pop(session_id, None)


# Deck configurations from yorumajo_game_core_spec.json
DECK_CARDS = {
    "A": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"],
    "B": ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8"],
    "C": ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8"],
    "D": ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"],
    "E": ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"],
    "F": ["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8"],
}

MODE_CONFIG = {
    "normal": {
        "roundCount": 3,
        "deckSequence": ["A", "B", "C"]
    },
    "deep": {
        "roundCount": 6,
        "deckSequence": ["A", "B", "C", "D", "E", "F"]
    }
}


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "service": "Yoru Majo Game Core",
        "version": "0.2.0",
        "status": "running"
    }


@app.post("/api/session/start", response_model=StartSessionResponse)
async def start_session(request: StartSessionRequest):
    """
    Start a new ritual session.
    Event: startSession from yorumajo_game_core_spec.json
    """
    session_id = str(uuid.uuid4())
    mode = request.mode
    
    # Initialize session state
    session = SessionState(
        sessionId=session_id,
        mode=mode,
        currentRoundIndex=0
    )
    
    # Generate shuffled card orders for all decks in this mode
    deck_sequence = MODE_CONFIG[mode]["deckSequence"]
    shuffled_orders = {}
    
    for deck_id in deck_sequence:
        original_cards = DECK_CARDS[deck_id].copy()
        import random
        random.shuffle(original_cards)
        shuffled_orders[deck_id] = original_cards
    
    session.shuffledCardOrders = shuffled_orders
    
    # Get first deck with shuffled order
    first_deck = deck_sequence[0]
    card_ids = shuffled_orders[first_deck]
    
    # Create first round
    first_round = RoundData(
        roundIndex=0,
        deckId=first_deck,
        phase="fear"
    )
    session.rounds.append(first_round)
    
    # Store session
    save_session(session)
    
    return StartSessionResponse(
        sessionId=session_id,
        mode=mode,
        currentRoundIndex=0,
        deckId=first_deck,
        cardIds=card_ids
    )


@app.post("/api/round/start", response_model=RoundStartResponse)
async def start_round(request: RoundStartRequest):
    """
    Start a new round.
    Event: onRoundStart from yorumajo_game_core_spec.json
    """
    session = get_session(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Get deck for this round
    deck_sequence = MODE_CONFIG[session.mode]["deckSequence"]
    if request.roundIndex >= len(deck_sequence):
        raise HTTPException(status_code=400, detail="Invalid round index")
    
    deck_id = deck_sequence[request.roundIndex]
    
    # Use shuffled order from session (or fallback to original if not found)
    card_ids = session.shuffledCardOrders.get(deck_id, DECK_CARDS[deck_id])
    
    # Create round if it doesn't exist
    if request.roundIndex >= len(session.rounds):
        new_round = RoundData(
            roundIndex=request.roundIndex,
            deckId=deck_id,
            phase="fear"
        )
        session.rounds.append(new_round)
    
    session.currentRoundIndex = request.roundIndex
    save_session(session)
    
    return RoundStartResponse(
        deckId=deck_id,
        cardIds=card_ids,
        phase="fear"
    )


@app.post("/api/card/select/fear", response_model=CardSelectResponse)
async def select_fear_card(request: CardSelectRequest):
    """
    Select a fear card.
    Event: onFearSelect from yorumajo_game_core_spec.json
    """
    session = get_session(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if request.roundIndex >= len(session.rounds):
        raise HTTPException(status_code=400, detail="Invalid round index")
    
    round_data = session.rounds[request.roundIndex]
    
    # Validate phase
    if round_data.phase != "fear":
        raise HTTPException(status_code=400, detail="Not in fear phase")
    
    # Add selection
    if len(round_data.fearSelections) >= 2:
        raise HTTPException(status_code=400, detail="Already selected 2 fear cards")
    
    round_data.fearSelections.append(request.cardId)
    
    # Check if phase is complete
    phase_complete = len(round_data.fearSelections) == 2
    if phase_complete:
        round_data.phase = "closer"
    
    save_session(session)
    
    return CardSelectResponse(
        updatedRound={
            "roundIndex": round_data.roundIndex,
            "deckId": round_data.deckId,
            "fearSelections": round_data.fearSelections,
            "closerSelections": round_data.closerSelections,
            "phase": round_data.phase
        },
        phaseComplete=phase_complete,
        roundComplete=False
    )


@app.post("/api/card/select/closer", response_model=CardSelectResponse)
async def select_closer_card(request: CardSelectRequest):
    """
    Select a closer card.
    Event: onCloserSelect from yorumajo_game_core_spec.json
    """
    session = get_session(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if request.roundIndex >= len(session.rounds):
        raise HTTPException(status_code=400, detail="Invalid round index")
    
    round_data = session.rounds[request.roundIndex]
    
    # Validate phase
    if round_data.phase != "closer":
        raise HTTPException(status_code=400, detail="Not in closer phase")
    
    # Add selection
    if len(round_data.closerSelections) >= 2:
        raise HTTPException(status_code=400, detail="Already selected 2 closer cards")
    
    round_data.closerSelections.append(request.cardId)
    
    # Check if round is complete
    round_complete = len(round_data.closerSelections) == 2
    if round_complete:
        round_data.phase = "complete"
    
    save_session(session)
    
    return CardSelectResponse(
        updatedRound={
            "roundIndex": round_data.roundIndex,
            "deckId": round_data.deckId,
            "fearSelections": round_data.fearSelections,
            "closerSelections": round_data.closerSelections,
            "phase": round_data.phase
        },
        phaseComplete=round_complete,
        roundComplete=round_complete
    )


@app.post("/api/round/complete", response_model=RoundCompleteResponse)
async def complete_round(request: RoundCompleteRequest):
    """
    Complete a round and update vector scores.
    Event: onRoundComplete from yorumajo_game_core_spec.json
    """
    session = get_session(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if request.roundIndex >= len(session.rounds):
        raise HTTPException(status_code=400, detail="Invalid round index")
    
    # Compute vector scores up to this point
    completed_rounds = session.rounds[:request.roundIndex + 1]
    vector_scores, light_scores, dark_scores = compute_vector_scores(
        completed_rounds,
        session.mode
    )
    session.vectorScores = vector_scores
    save_session(session)
    
    # Check if this is the final round
    total_rounds = MODE_CONFIG[session.mode]["roundCount"]
    is_final = (request.roundIndex + 1) >= total_rounds
    
    # Convert to dict for response
    scores_dict = {
        f"V{i}": getattr(vector_scores, f"V{i}")
        for i in range(1, 9)
    }
    
    return RoundCompleteResponse(
        vectorScores=scores_dict,
        isFinalRound=is_final
    )


@app.post("/api/test/complete", response_model=TestCompleteResponse)
async def complete_test(session_id: str):
    """
    Complete all rounds and trigger analysis.
    Event: testCompleted from yorumajo_game_core_spec.json
    """
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Compute final vector scores
    vector_scores, light_scores, dark_scores = compute_vector_scores(
        session.rounds,
        session.mode
    )
    session.vectorScores = vector_scores
    
    # Derive flags
    derived_flags = derive_flags(light_scores, dark_scores, session.mode)
    
    # Build shadow profile
    shadow_profile = build_shadow_profile(
        derived_flags,
        light_scores,
        dark_scores,
        session.mode
    )
    session.shadowProfile = shadow_profile
    
    # Prepare selections for analysis
    selections = []
    for round_data in session.rounds:
        round_selections = {
            "roundIndex": round_data.roundIndex,
            "deckId": round_data.deckId,
            "cards": []
        }
        for card_id in round_data.fearSelections:
            round_selections["cards"].append({"cardId": card_id, "tag": "fear"})
        for card_id in round_data.closerSelections:
            round_selections["cards"].append({"cardId": card_id, "tag": "closer"})
        selections.append(round_selections)
    
    # Convert factor scores for analysis
    factor_scores = {f"F{i}": light_scores[f"F{i}"] + dark_scores.get(f"F{i}", 0) for i in range(1, 9)}
    
    # Convert to V notation for analysis client
    light_scores_v = {f"V{i}": light_scores[f"F{i}"] for i in range(1, 9)}
    dark_scores_v = {f"V{i}": dark_scores.get(f"F{i}", 0) for i in range(1, 9)} if dark_scores else None
    
    # Call analysis hook
    analysis_result = await analysis_client.analyze(
        mode=session.mode,
        selections=selections,
        factor_scores=factor_scores,
        derived_flags=derived_flags,
        light_scores=light_scores_v,
        dark_scores=dark_scores_v
    )
    
    # Store analysis results in session
    session.personaSnapshotTitle = analysis_result.get("persona_snapshot_title")
    session.personaSnapshotText = analysis_result.get("persona_snapshot_text")
    session.witchVoiceSummary = analysis_result.get("witch_voice_summary")
    session.readingParagraphs = analysis_result.get("reading_paragraphs")
    session.ritualHint = analysis_result.get("ritual_hint")
    session.personalityDigest = analysis_result.get("personality_digest")
    save_session(session)
    
    # Convert vector scores to dict
    scores_dict = {f"V{i}": getattr(vector_scores, f"V{i}") for i in range(1, 9)}
    
    # Convert light/dark scores to V notation for frontend
    light_scores_v = {f"V{i}": light_scores[f"F{i}"] for i in range(1, 9)}
    dark_scores_v = {f"V{i}": dark_scores.get(f"F{i}", 0) for i in range(1, 9)}
    
    return TestCompleteResponse(
        vectorScores=scores_dict,
        analysisResult=analysis_result,
        mode=session.mode,
        lightScores=light_scores_v,
        darkScores=dark_scores_v
    )


@app.post("/api/question/free", response_model=FreeQuestionResponse)
async def submit_free_question(request: FreeQuestionRequest):
    """
    Submit a free-form question to the mirror.
    Event: freeQuestionSubmitted from yorumajo_game_core_spec.json
    
    Note: This endpoint assumes the question has already been classified.
    Classification should happen in a separate layer before calling this.
    """
    session = get_session(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Store question
    session.freeQuestion = request.question
    
    # Route based on classification
    if request.classification == "harmful_query":
        # Crisis support - no witch voice
        return FreeQuestionResponse(
            route="crisis_support",
            safetyResponse=(
                "If you are struggling or thinking about harming yourself, please seek "
                "immediate help from a trusted person or local emergency services. "
                "You deserve support and you are not alone."
            )
        )
    
    elif request.classification == "inappropriate_query":
        # Strict, angry, scary refusal
        return FreeQuestionResponse(
            route="inappropriate_rejection",
            safetyResponse=(
                "The mirror recoils. Those words have no place in this ritual. "
                "I will not carry them for you."
            )
        )
    
    elif request.classification == "irrelevant_statement":
        # Cold, slightly angry rejection
        return FreeQuestionResponse(
            route="irrelevant_rejection",
            safetyResponse=(
                "The mirror fogs over. You offer no question, only noise. "
                "Do not waste my breath again."
            )
        )
    
    elif request.classification == "relevant":
        # Generate full omen
        # Get QRNG value
        qrng_values, source = await qrng_client.get_values(count=1)
        qrng_value = qrng_values[0]
        session.omenSeed = qrng_value
        
        # Generate omen
        omen_result = await omen_client.generate_omen(
            shadow_title=session.personaSnapshotTitle or "The Mirror's Reflection",
            personality_digest=session.personalityDigest or "",
            user_question=request.question,
            qrng_value=qrng_value
        )
        
        session.omenText = omen_result["omen_text"]
        save_session(session)
        
        return FreeQuestionResponse(
            route="omen",
            omen=omen_result
        )
    
    else:
        raise HTTPException(status_code=400, detail="Invalid classification")


@app.get("/api/session/{session_id}")
async def get_session_state(session_id: str):
    """Get current session state."""
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return session.dict()


@app.post("/api/omen/ask", response_model=OmenAskResponse)
async def ask_omen(request: OmenAskRequest):
    """
    Ask the mirror a question with classification and omen generation.
    
    Flow:
    1. Classify query (relevant/irrelevant/inappropriate/harmful)
    2. Handle each classification:
       - harmful: Return crisis response (no retry)
       - inappropriate: Return strict rejection (retry on attempt 1)
       - irrelevant: Return cold rejection (retry on attempt 1)
       - relevant: Generate full omen with QRNG
    3. Return response with retry flag
    """
    session = get_session(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Validate gemini_client
    if not gemini_client:
        logger.error("[OmenAsk] Gemini client not initialized")
        raise HTTPException(status_code=500, detail="AI service not available")
    
    logger.info(f"[OmenAsk] Session {request.sessionId}, Question: {request.question}, Attempt: {request.attemptNumber}")
    
    # Step 1: Classify query
    try:
        classification_result = classify_query(gemini_client, request.question)
        classification = classification_result['classification']
        
        logger.info(f"[OmenAsk] Classification: {classification}")
        
    except Exception as e:
        logger.error(f"[OmenAsk] Classification error: {e}")
        raise HTTPException(status_code=500, detail="Failed to classify query")
    
    # Step 2: Handle harmful queries (no retry)
    if classification == 'harmful_query':
        response_text = get_harmful_query_response()
        return OmenAskResponse(
            classification='harmful_query',
            response_text=response_text,
            allow_retry=False
        )
    
    # Step 3: Handle inappropriate queries (NO RETRY - strict rejection)
    elif classification == 'inappropriate_query':
        response_text = get_inappropriate_rejection(gemini_client)
        
        return OmenAskResponse(
            classification='inappropriate_query',
            response_text=response_text,
            allow_retry=False  # No second chance for inappropriate content
        )
    
    # Step 4: Handle irrelevant queries (retry on first attempt)
    elif classification == 'irrelevant_statement':
        response_text = get_irrelevant_rejection(gemini_client, request.question)
        allow_retry = (request.attemptNumber == 1)
        
        return OmenAskResponse(
            classification='irrelevant_statement',
            response_text=response_text,
            allow_retry=allow_retry
        )
    
    # Step 5: Handle relevant queries (generate full omen)
    elif classification == 'relevant':
        try:
            # Build shadow profile from session
            shadow_profile = None
            if session.vectorScores:
                # Convert VectorScores model to dict
                scores_dict = {
                    'V1': session.vectorScores.V1,
                    'V2': session.vectorScores.V2,
                    'V3': session.vectorScores.V3,
                    'V4': session.vectorScores.V4,
                    'V5': session.vectorScores.V5,
                    'V6': session.vectorScores.V6,
                    'V7': session.vectorScores.V7,
                    'V8': session.vectorScores.V8,
                }
                
                # Simple dominant/rejected detection from overall scores
                # Dominant: scores > 0.3, Rejected: scores < -0.3
                dominant = [k for k, v in scores_dict.items() if v > 0.3]
                rejected = [k for k, v in scores_dict.items() if v < -0.3]
                
                shadow_profile = {
                    'mode': session.mode,
                    'dominant_factors': dominant[:3],  # Top 3
                    'rejected_factors': rejected[:3],   # Top 3
                }
                
                # Add surface/shadow breakdown for deep mode
                if session.mode == "deep" and session.vectorScores.light_scores and session.vectorScores.dark_scores:
                    # Convert F notation to V notation
                    light_scores_v = {f"V{i}": session.vectorScores.light_scores.get(f"F{i}", 0) for i in range(1, 9)}
                    dark_scores_v = {f"V{i}": session.vectorScores.dark_scores.get(f"F{i}", 0) for i in range(1, 9)}
                    
                    # Detect surface vs shadow differences
                    surface_dominant = [k for k, v in light_scores_v.items() if v > 0.3]
                    surface_rejected = [k for k, v in light_scores_v.items() if v < -0.3]
                    shadow_dominant = [k for k, v in dark_scores_v.items() if v > 0.3]
                    shadow_rejected = [k for k, v in dark_scores_v.items() if v < -0.3]
                    
                    shadow_profile['surface_traits'] = {
                        'dominant': surface_dominant[:3],
                        'rejected': surface_rejected[:3]
                    }
                    shadow_profile['shadow_traits'] = {
                        'dominant': shadow_dominant[:3],
                        'rejected': shadow_rejected[:3]
                    }
            
            # Generate omen with QRNG
            omen_result = generate_omen(
                gemini_client,
                request.question,
                shadow_profile
            )
            
            # Store in session
            session.freeQuestion = request.question
            session.omenText = omen_result['omen_text']
            session.omenSeed = omen_result['quantum_seed']
            save_session(session)
            
            return OmenAskResponse(
                classification='relevant',
                response_text=omen_result['omen_text'],
                tone=omen_result['tone'],
                quantum_seed=omen_result['quantum_seed'],
                allow_retry=False
            )
            
        except Exception as e:
            logger.error(f"[OmenAsk] Omen generation error: {e}")
            raise HTTPException(status_code=500, detail="Failed to generate omen")
    
    else:
        logger.error(f"[OmenAsk] Unknown classification: {classification}")
        raise HTTPException(status_code=500, detail="Unknown classification")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8080))
    uvicorn.run(app, host="0.0.0.0", port=port)

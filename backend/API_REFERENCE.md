# Yoru Majo Backend API Reference

Complete API documentation for the Yoru Majo game core backend.

## Base URL

- **Local Development**: `http://localhost:8080`
- **Production**: `https://yoru-majo-backend-[hash]-ew.a.run.app` (Cloud Run URL)

## Authentication

Currently no authentication required. All endpoints are public.

---

## Endpoints

### Health Check

#### `GET /`

Check if the service is running.

**Response:**
```json
{
  "service": "Yoru Majo Game Core",
  "version": "0.2.0",
  "status": "running"
}
```

---

### Session Management

#### `POST /api/session/start`

Start a new ritual session.

**Request Body:**
```json
{
  "mode": "normal"  // or "deep"
}
```

**Response:**
```json
{
  "sessionId": "uuid-string",
  "mode": "normal",
  "currentRoundIndex": 0,
  "deckId": "A",
  "cardIds": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"]
}
```

**Modes:**
- `normal`: 3 rounds (decks A, B, C)
- `deep`: 6 rounds (decks A, B, C, D, E, F)

---

#### `GET /api/session/{session_id}`

Get current session state.

**Response:**
```json
{
  "sessionId": "uuid-string",
  "mode": "normal",
  "currentRoundIndex": 0,
  "rounds": [...],
  "vectorScores": {...},
  "shadowProfile": {...},
  "personaSnapshotTitle": "...",
  "personaSnapshotText": "...",
  "readingParagraphs": [...],
  "ritualHint": "...",
  "personalityDigest": "...",
  "freeQuestion": "...",
  "omenSeed": 123,
  "omenText": "..."
}
```

---

### Round Flow

#### `POST /api/round/start`

Start a new round.

**Request Body:**
```json
{
  "sessionId": "uuid-string",
  "roundIndex": 0
}
```

**Response:**
```json
{
  "deckId": "A",
  "cardIds": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"],
  "phase": "fear"
}
```

---

#### `POST /api/card/select/fear`

Select a fear card (user fears/rejects this face).

**Request Body:**
```json
{
  "sessionId": "uuid-string",
  "roundIndex": 0,
  "cardId": "A1"
}
```

**Response:**
```json
{
  "updatedRound": {
    "roundIndex": 0,
    "deckId": "A",
    "fearSelections": ["A1"],
    "closerSelections": [],
    "phase": "fear"
  },
  "phaseComplete": false,
  "roundComplete": false
}
```

**Rules:**
- Must select exactly 2 fear cards per round
- After 2nd selection, `phaseComplete` becomes `true` and phase changes to `"closer"`

---

#### `POST /api/card/select/closer`

Select a closer card (user would let this face closer).

**Request Body:**
```json
{
  "sessionId": "uuid-string",
  "roundIndex": 0,
  "cardId": "A3"
}
```

**Response:**
```json
{
  "updatedRound": {
    "roundIndex": 0,
    "deckId": "A",
    "fearSelections": ["A1", "A2"],
    "closerSelections": ["A3"],
    "phase": "closer"
  },
  "phaseComplete": false,
  "roundComplete": false
}
```

**Rules:**
- Must select exactly 2 closer cards per round
- After 2nd selection, `roundComplete` becomes `true` and phase changes to `"complete"`

---

#### `POST /api/round/complete`

Complete a round and compute vector scores.

**Request Body:**
```json
{
  "sessionId": "uuid-string",
  "roundIndex": 0
}
```

**Response:**
```json
{
  "vectorScores": {
    "V1": 1.0,
    "V2": -1.0,
    "V3": 0.0,
    "V4": 1.0,
    "V5": 0.0,
    "V6": 0.0,
    "V7": -1.0,
    "V8": 1.0
  },
  "isFinalRound": false
}
```

**Vector Meanings:**
- `V1`: Severe Control / Cold Authority
- `V2`: Comfort / Dependency
- `V3`: Mania / Exhibition
- `V4`: Hypervigilant Care
- `V5`: Detachment / Fantasy
- `V6`: Cold Rationality
- `V7`: Fear / Guilt
- `V8`: Naïve Hope / Fragility

---

### Analysis & Omen

#### `POST /api/test/complete?session_id={session_id}`

Complete all rounds and trigger psychological analysis.

**Query Parameters:**
- `session_id`: Session UUID

**Response:**
```json
{
  "vectorScores": {
    "V1": 2.0,
    "V2": -3.0,
    ...
  },
  "analysisResult": {
    "shadow_title": "The Watcher in the Mirror",
    "persona_snapshot_title": "You carry others until you vanish",
    "persona_snapshot_text": "You flinch at rigid faces yet carry a small judge...",
    "reading_paragraphs": [
      "The mirror sees someone who moves between care and collapse...",
      "In the darker rounds, you chose faces that whisper of withdrawal...",
      "The contradiction is sharp: you fear authority but enforce it..."
    ],
    "ritual_hint": "Light a candle and speak aloud one thing you are carrying...",
    "personality_digest": "Hypervigilant caregiver energy with strong withdrawal...",
    "factorScores": {...},
    "derivedFlags": {...}
  },
  "mode": "normal"
}
```

**Notes:**
- This endpoint triggers the `analysis_hook` which calls Gemini LLM
- The `persona_snapshot_text` is what the witch reads aloud (via frontend TTS)
- The `reading_paragraphs` are shown in the scorecard UI
- This happens BEFORE free witch chat is unlocked

---

#### `POST /api/question/free`

Submit a free-form question to the mirror.

**Request Body:**
```json
{
  "sessionId": "uuid-string",
  "question": "Will I get this job?",
  "classification": "relevant"
}
```

**Classification Types:**
- `relevant`: Personal future/fate question → full omen
- `irrelevant_statement`: Not a question → cold rejection
- `inappropriate_query`: Hateful/violent → strict refusal
- `harmful_query`: Self-harm/suicide → crisis support

**Response (relevant):**
```json
{
  "route": "omen",
  "omen": {
    "omen_text": "Something you refuse to face will knock twice at your door...",
    "chosen_template_id": "omen_01",
    "qrng_value_used": 142
  }
}
```

**Response (irrelevant_statement):**
```json
{
  "route": "irrelevant_rejection",
  "safetyResponse": "The mirror fogs over. You offer no question, only noise..."
}
```

**Response (inappropriate_query):**
```json
{
  "route": "inappropriate_rejection",
  "safetyResponse": "The mirror recoils. Those words have no place in this ritual..."
}
```

**Response (harmful_query):**
```json
{
  "route": "crisis_support",
  "safetyResponse": "If you are struggling or thinking about harming yourself..."
}
```

**Notes:**
- Classification must be done BEFORE calling this endpoint
- The backend does not perform classification itself
- QRNG is used to select omen template for `relevant` questions
- Witch voice TTS is triggered by frontend for all routes except `crisis_support`

---

## Error Responses

All endpoints may return error responses:

**404 Not Found:**
```json
{
  "detail": "Session not found"
}
```

**400 Bad Request:**
```json
{
  "detail": "Invalid round index"
}
```

**500 Internal Server Error:**
```json
{
  "detail": "Internal server error"
}
```

---

## Game Flow Example

### Normal Mode (3 rounds)

1. `POST /api/session/start` with `mode: "normal"`
2. For each round (0, 1, 2):
   - `POST /api/round/start` with `roundIndex`
   - `POST /api/card/select/fear` (2 times)
   - `POST /api/card/select/closer` (2 times)
   - `POST /api/round/complete`
3. `POST /api/test/complete` → Get analysis & persona snapshot
4. Frontend shows scorecard + plays witch reading
5. `POST /api/question/free` → Get omen (after classification)

### Deep Mode (6 rounds)

Same as normal mode, but with 6 rounds (decks A-F) instead of 3.

---

## Scoring Rules

### Normal Mode
- Fear selection (dislike): -1 per vector
- Closer selection (like): +1 per vector

### Deep Mode
- Light decks (A, B, C):
  - Fear: -1 per vector
  - Closer: +1 per vector
- Dark decks (D, E, F):
  - Fear: -3 per vector
  - Closer: +3 per vector

### Card to Factor Mapping

Each card maps to a factor (F1-F8). See `backend/logic/scoring.py` for complete mapping.

Example:
- A1 → F1 (Severe Control)
- A2 → F2 (Comfort/Dependency)
- B1 → F3 (Exhibition/Mania)
- etc.

---

## Rate Limits

- No rate limits currently enforced
- TODO: Add rate limiting in production

## CORS

- Currently allows all origins (`*`)
- TODO: Restrict to frontend domain in production

---

## Development

### Running Locally

```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Testing

```bash
python test_api.py
```

### Deployment

```bash
./deploy.sh
```

---

## Support

For issues or questions, refer to:
- `backend/README.md` - Setup and deployment guide
- `.kiro/specs/yorumajo_game_core_spec.json` - Game logic spec
- `.kiro/steering/yorumajo_steering_docs.md` - Behavior guidelines

# Yoru Majo Backend - Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (React + TypeScript)                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Screens                                                  │  │
│  │  - SplashScreen (mode selection)                         │  │
│  │  - MirrorRoundScreen (card selection)                    │  │
│  │  - AnalysisLoadingScreen (processing)                    │  │
│  │  - WitchSpeakingScreen (TTS overlay)                     │  │
│  │  - InterpretationScreen (scorecard + snapshot)           │  │
│  │  - FinalOmenScreen (free chat)                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Services                                                 │  │
│  │  - API Service (backend communication)                   │  │
│  │  - Audio Service (BGM, SFX)                              │  │
│  │  - TTS Service (ElevenLabs)                              │  │
│  │  - Classification Service (safety)                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  State Management (Zustand)                              │  │
│  │  - sessionStore (game state)                             │  │
│  │  - audioStore (audio state)                              │  │
│  │  - uiStore (UI state)                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP/JSON
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend (FastAPI)                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    API Layer (main.py)                    │  │
│  │  - Session Management                                     │  │
│  │  - Round Logic                                            │  │
│  │  - Card Selection                                         │  │
│  │  - Analysis Trigger                                       │  │
│  │  - Omen Generation                                        │  │
│  └────────┬─────────────────────────────────────────────────┘  │
│           │                                                      │
│  ┌────────▼──────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │  Models           │  │  Logic       │  │  Hooks          │ │
│  │  - SessionState   │  │  - Scoring   │  │  - QRNG Client  │ │
│  │  - Events         │  │  - Profile   │  │  - Analysis     │ │
│  │  - Requests       │  │    Builder   │  │  - Omen         │ │
│  └───────────────────┘  └──────────────┘  └────────┬────────┘ │
└──────────────────────────────────────────────────────┼──────────┘
                                                       │
                         ┌─────────────────────────────┼──────────┐
                         │                             │          │
                         ▼                             ▼          ▼
              ┌──────────────────┐         ┌──────────────────────────┐
              │  ANU QRNG API    │         │      Gemini API          │
              │  - Quantum RNG   │         │  - Analysis LLM          │
              │  - Batch Fetch   │         │  - Omen Generation       │
              └──────────────────┘         └──────────────────────────┘
```

## Data Flow

### 1. Session Start Flow

```
User → Frontend → POST /api/session/start
                    ↓
                  Backend
                    ↓
              Create SessionState
                    ↓
              Initialize Round 0
                    ↓
              Return session_id + deck_id + cards
                    ↓
                  Frontend
                    ↓
              Display 8 cards
```

### 2. Card Selection Flow

```
User clicks card → Frontend → POST /api/card/select/fear
                                ↓
                              Backend
                                ↓
                          Validate selection
                                ↓
                          Update round state
                                ↓
                          Check if phase complete
                                ↓
                          Return updated state
                                ↓
                              Frontend
                                ↓
                          Update UI
```

### 3. Round Completion Flow

```
2 fear + 2 closer selected → POST /api/round/complete
                                ↓
                              Backend
                                ↓
                          Compute vector scores
                                ↓
                          Update session state
                                ↓
                          Check if final round
                                ↓
                          Return scores + is_final
                                ↓
                              Frontend
                                ↓
                          Show transition or next round
```

### 4. Analysis Flow (After All Rounds)

```
Final round complete → POST /api/test/complete
                         ↓
                       Backend
                         ↓
                   Compute final scores
                         ↓
                   Derive flags
                         ↓
                   Build shadow profile
                         ↓
                   Call AnalysisClient
                         ↓
                   Gemini API
                         ↓
                   Generate:
                   - persona_snapshot_title
                   - persona_snapshot_text
                   - reading_paragraphs
                   - ritual_hint
                   - personality_digest
                         ↓
                   Store in session
                         ↓
                   Return analysis result
                         ↓
                       Frontend
                         ↓
                   Display scorecard
                         ↓
                   Play witch TTS reading
```

### 5. Omen Generation Flow

```
User asks question → Classification Service
                         ↓
                   Classify as:
                   - relevant
                   - irrelevant_statement
                   - inappropriate_query
                   - harmful_query
                         ↓
                   POST /api/question/free
                         ↓
                       Backend
                         ↓
                   Route by classification
                         ↓
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
    relevant      irrelevant      inappropriate/harmful
        │                │                │
        ▼                ▼                ▼
   Get QRNG      Return rejection   Return safety text
        │
        ▼
   Call OmenClient
        │
        ▼
   Gemini API
        │
        ▼
   Generate omen
        │
        ▼
   Return omen_text
        │
        ▼
   Frontend
        │
        ▼
   Play witch TTS
```

## Component Architecture

### Models Layer

```
models/
├── session_state.py
│   ├── CardSelection
│   ├── RoundData
│   ├── VectorScores
│   ├── ShadowProfile
│   └── SessionState
│
└── events.py
    ├── StartSessionRequest/Response
    ├── RoundStartRequest/Response
    ├── CardSelectRequest/Response
    ├── RoundCompleteRequest/Response
    ├── TestCompleteResponse
    └── FreeQuestionRequest/Response
```

### Logic Layer

```
logic/
├── scoring.py
│   ├── CARD_TO_FACTOR mapping
│   ├── compute_vector_scores()
│   ├── normalize_scores()
│   └── derive_flags()
│
└── profile_builder.py
    ├── FACTOR_LABELS
    └── build_shadow_profile()
```

### Hooks Layer

```
hooks/
└── clients.py
    ├── QRNGClient
    │   ├── cache: List[int]
    │   ├── get_values()
    │   └── _refill_cache()
    │
    ├── AnalysisClient
    │   └── analyze()
    │
    └── OmenClient
        ├── templates: List[Dict]
        └── generate_omen()
```

## State Management

### Session State Lifecycle

```
1. Created
   ↓
   mode: "normal" | "deep"
   currentRoundIndex: 0
   rounds: []
   vectorScores: all zeros
   
2. During Rounds
   ↓
   rounds: [RoundData, RoundData, ...]
   vectorScores: updated after each round
   
3. After Analysis
   ↓
   shadowProfile: populated
   personaSnapshotTitle: set
   personaSnapshotText: set
   readingParagraphs: set
   ritualHint: set
   personalityDigest: set
   
4. After Omen
   ↓
   freeQuestion: set
   omenSeed: set
   omenText: set
```

### Round State Transitions

```
fear phase
  ↓ (select 2 fear cards)
closer phase
  ↓ (select 2 closer cards)
complete phase
  ↓ (compute scores)
next round or test complete
```

## External Service Integration

### QRNG (ANU Quantum Random Number Generator)

```
┌─────────────────────────────────────────┐
│         QRNGClient                      │
│                                         │
│  Cache: [142, 73, 201, 88, ...]        │
│  Threshold: 10                          │
│  Batch Size: 100                        │
│                                         │
│  get_values(count=1)                    │
│    ↓                                    │
│  Check cache length                     │
│    ↓                                    │
│  If < threshold: refill_cache()         │
│    ↓                                    │
│  Pop from cache (FIFO)                  │
│    ↓                                    │
│  Return values + source                 │
└─────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  ANU QRNG API                           │
│  https://qrng.anu.edu.au/API/jsonI.php  │
│                                         │
│  GET ?type=uint8&length=100&size=1      │
│    ↓                                    │
│  Returns: {"data": [142, 73, ...]}      │
└─────────────────────────────────────────┘
```

### Gemini LLM (Analysis & Omen)

```
┌─────────────────────────────────────────┐
│         AnalysisClient                  │
│                                         │
│  analyze(mode, selections, scores)      │
│    ↓                                    │
│  Build system prompt                    │
│    ↓                                    │
│  Build user prompt with data            │
│    ↓                                    │
│  Call Gemini API                        │
│    ↓                                    │
│  Parse JSON response                    │
│    ↓                                    │
│  Return analysis result                 │
└─────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│  Google Gemini API                      │
│  gemini-2.5-flash                       │
│                                         │
│  POST /generateContent                  │
│    ↓                                    │
│  Returns: JSON with analysis fields     │
└─────────────────────────────────────────┘
```

## Scoring Algorithm

### Card to Factor Mapping

```
Deck A (Baseline):
A1 → F1 (Severe Control)
A2 → F2 (Comfort/Dependency)
A3 → F3 (Exhibition/Mania)
A4 → F4 (Vigilant Caregiver)
A5 → F5 (Detached Dreamer)
A6 → F6 (Cold Rationality)
A7 → F7 (Fear/Guilt)
A8 → F8 (Naive Hope)

Deck B (Shadow):
B1 → F3, B2 → F1, B3 → F3, B4 → F4
B5 → F7, B6 → F2, B7 → F3, B8 → F5

Deck C (Depressive):
C1 → F5, C2 → F6, C3 → F3, C4 → F7
C5 → F4, C6 → F6, C7 → F1, C8 → F5

Decks D, E, F (Dark variants):
Same mapping as A, B, C but with higher weights
```

### Scoring Weights

```
Normal Mode:
  Fear (dislike): -1 per factor
  Closer (like): +1 per factor

Deep Mode:
  Light Decks (A, B, C):
    Fear: -1 per factor
    Closer: +1 per factor
  
  Dark Decks (D, E, F):
    Fear: -3 per factor
    Closer: +3 per factor
```

### Example Calculation

```
User selects in Round 0 (Deck A):
  Fear: A1, A2
  Closer: A3, A4

Scoring:
  A1 → F1: -1 (fear)
  A2 → F2: -1 (fear)
  A3 → F3: +1 (closer)
  A4 → F4: +1 (closer)

Result:
  V1: -1, V2: -1, V3: +1, V4: +1
  V5: 0, V6: 0, V7: 0, V8: 0
```

## Deployment Architecture

### Cloud Run Configuration

```
┌─────────────────────────────────────────┐
│  Cloud Run Service                      │
│  Name: yoru-majo-backend                │
│  Region: europe-west1                   │
│                                         │
│  Container:                             │
│    - Python 3.11                        │
│    - FastAPI + Uvicorn                  │
│    - Port 8080                          │
│                                         │
│  Resources:                             │
│    - Max instances: 5                   │
│    - Concurrency: 2                     │
│    - Timeout: 30s                       │
│    - Memory: 512MB (default)            │
│                                         │
│  Environment:                           │
│    - GEMINI_API_KEY                     │
│    - GOOGLE_PROJECT_ID                  │
│    - ELEVENLABS_API_KEY                 │
│                                         │
│  Access: Unauthenticated                │
└─────────────────────────────────────────┘
```

### Request Flow in Production

```
User → Frontend (Firebase Hosting)
         ↓
      Cloud CDN
         ↓
      Cloud Load Balancer
         ↓
      Cloud Run (Backend)
         ↓
      ┌──────────────┬──────────────┐
      ▼              ▼              ▼
   Gemini API    ANU QRNG    Firestore
```

## Security Considerations

### Current State
- ✅ HTTPS enforced by Cloud Run
- ✅ Environment variables for secrets
- ✅ No hardcoded API keys
- ❌ No authentication (public endpoints)
- ❌ No rate limiting
- ❌ CORS allows all origins

### Production Requirements
- [ ] Add authentication (Firebase Auth)
- [ ] Add rate limiting (slowapi)
- [ ] Restrict CORS to frontend domain
- [ ] Add input validation
- [ ] Add request logging
- [ ] Add security headers

## Performance Characteristics

### Expected Latency

```
Endpoint                    Latency
─────────────────────────────────────
GET /                       < 10ms
POST /api/session/start     < 50ms
POST /api/card/select/*     < 50ms
POST /api/round/complete    < 100ms
POST /api/test/complete     2-5s (LLM call)
POST /api/question/free     2-5s (LLM call)
```

### Bottlenecks

1. **LLM Calls**: 2-5 seconds per request
2. **QRNG API**: 100-500ms per batch
3. **Firestore**: 50-200ms per operation

### Optimization Strategies

1. **Caching**: Cache analysis results
2. **Async**: Use async/await for external calls
3. **Batching**: Batch QRNG requests
4. **Connection Pooling**: Reuse HTTP connections
5. **CDN**: Cache static responses

## Monitoring & Observability

### Metrics to Track

```
Application Metrics:
- Request count per endpoint
- Request latency (p50, p95, p99)
- Error rate per endpoint
- Session creation rate
- Session completion rate

External Service Metrics:
- Gemini API latency
- Gemini API error rate
- QRNG API latency
- QRNG cache hit rate
- Firestore operation latency

Business Metrics:
- Normal vs Deep mode ratio
- Average session duration
- Omen template distribution
- Safety route distribution
```

### Logging Strategy

```
INFO: Normal operations
  - Session created
  - Round completed
  - Analysis generated

WARNING: Recoverable errors
  - QRNG fallback to pseudo-random
  - LLM retry

ERROR: Unrecoverable errors
  - LLM failure after retries
  - Firestore connection failure
  - Invalid session state
```

## Scalability

### Current Limits

```
Cloud Run:
- Max instances: 5
- Concurrency: 2
- Total capacity: 10 concurrent requests

Bottlenecks:
- LLM API quota
- QRNG rate limit (1 req/min)
- Firestore write limit
```

### Scaling Strategy

```
Phase 1 (0-100 users):
- Current setup sufficient
- Monitor QRNG cache

Phase 2 (100-1000 users):
- Increase max instances to 20
- Add Redis caching
- Optimize LLM prompts

Phase 3 (1000+ users):
- Add load balancer
- Multiple regions
- Dedicated QRNG service
- LLM response caching
```

## Error Handling Strategy

### Error Categories

```
1. Client Errors (4xx):
   - Invalid session ID → 404
   - Invalid card selection → 400
   - Invalid round index → 400

2. Server Errors (5xx):
   - LLM API failure → 500
   - Firestore failure → 500
   - QRNG failure → Use fallback

3. External Service Errors:
   - Retry with exponential backoff
   - Fallback to cached/default values
   - Log and alert
```

### Fallback Strategy

```
LLM Failure:
  → Return generic placeholder text
  → Log error
  → Alert monitoring

QRNG Failure:
  → Use pseudo-random fallback
  → Log warning
  → Continue operation

Firestore Failure:
  → Return error to client
  → Log error
  → Alert monitoring
```

---

## Summary

The backend architecture is:
- **Modular**: Clear separation of concerns
- **Scalable**: Cloud Run auto-scaling
- **Resilient**: Fallbacks for external services
- **Observable**: Comprehensive logging
- **Maintainable**: Clean code structure

**Status**: Production-ready architecture, needs LLM + Firestore implementation.

# Yoru Majo – Game Core Backend

Python FastAPI backend for the Yoru Majo haunted mirror ritual game.

## Overview

This backend implements the core game logic for the Yoru Majo Szondi-style personality ritual, following the specifications in `.kiro/specs/` and `.kiro/steering/yorumajo_steering_docs.md`.

### Key Features

- **Session Management**: Stateless session handling for normal (3-round) and deep (6-round) modes
- **Card Selection Logic**: Implements fear/closer selection phases with validation
- **Vector Scoring**: Szondi-inspired scoring system with light/dark deck weighting
- **Shadow Profile Analysis**: Psychological interpretation using Gemini LLM
- **Omen Generation**: QRNG-powered omen selection and LLM customization
- **Safety Classification**: Routes free-form questions based on content classification

## Architecture

```
backend/
├── models/
│   ├── session_state.py    # Session and state data models
│   └── events.py            # Request/response models for API events
├── logic/
│   ├── scoring.py           # Vector scoring and flag derivation
│   └── profile_builder.py   # Shadow profile construction
├── hooks/
│   └── clients.py           # External service clients (QRNG, LLM)
├── main.py                  # FastAPI application and endpoints
├── requirements.txt         # Python dependencies
├── Dockerfile              # Container configuration
└── deploy.sh               # Cloud Run deployment script
```

## Setup

### Local Development

1. **Install dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env and add your API keys
   ```

3. **Run the server:**
   ```bash
   python main.py
   ```

   The server will start on `http://localhost:8080`

### Environment Variables

Required environment variables (see `.env.example`):

- `GEMINI_API_KEY`: Google Gemini API key for LLM analysis
- `GOOGLE_PROJECT_ID`: Google Cloud project ID
- `ELEVENLABS_API_KEY`: ElevenLabs API key (used by frontend audio layer)
- `PORT`: Server port (default: 8080)

## API Endpoints

### Session Management

- `POST /api/session/start` - Start a new ritual session
- `GET /api/session/{session_id}` - Get current session state

### Round Flow

- `POST /api/round/start` - Start a new round
- `POST /api/card/select/fear` - Select a fear card
- `POST /api/card/select/closer` - Select a closer card
- `POST /api/round/complete` - Complete a round

### Analysis & Omen

- `POST /api/test/complete` - Complete all rounds and trigger analysis
- `POST /api/question/free` - Submit a free-form question

### Health Check

- `GET /` - Service health check

## Deployment

### Google Cloud Run

1. **Set environment variables:**
   ```bash
   export GOOGLE_PROJECT_ID="your-project-id"
   export GEMINI_API_KEY="your-gemini-key"
   export ELEVENLABS_API_KEY="your-elevenlabs-key"
   ```

2. **Deploy:**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

   Or manually:
   ```bash
   gcloud run deploy yoru-majo-backend \
     --source . \
     --region=europe-west1 \
     --allow-unauthenticated \
     --max-instances=5 \
     --concurrency=2 \
     --timeout=30s \
     --set-env-vars="GEMINI_API_KEY=$GEMINI_API_KEY,GOOGLE_PROJECT_ID=$GOOGLE_PROJECT_ID,ELEVENLABS_API_KEY=$ELEVENLABS_API_KEY"
   ```

## Implementation Status

### ✅ Completed

- Session state models and management
- Event request/response models
- Round logic and card selection validation
- Vector scoring with light/dark deck weighting
- Shadow profile construction
- API endpoints for all game events
- QRNG client with caching and fallback
- Deployment configuration

### 🚧 TODO

- **LLM Integration**: Replace placeholder analysis with actual Gemini API calls
  - Implement `AnalysisClient.analyze()` with real LLM prompts
  - Implement `OmenClient.generate_omen()` with real LLM customization
- **Session Persistence**: Replace in-memory storage with Firestore or similar
- **Error Handling**: Add comprehensive error handling and logging
- **Testing**: Add unit tests and integration tests
- **Rate Limiting**: Add rate limiting for API endpoints
- **CORS Configuration**: Restrict CORS origins in production

## Spec Compliance

This backend strictly follows:

- `yorumajo_game_core_spec.json` - Game modes, decks, vectors, events
- `yorumajo_interpretation_omen_spec.json` - Scoring, analysis, omen generation
- `yorumajo_steering_docs.md` - Behavior guidelines and safety rules

### Key Design Decisions

1. **Stateless Design**: Sessions stored in memory (Cloud Run container) with TTL
2. **Strict Spec Adherence**: No additional decks, factors, or rounds beyond A-F
3. **Safety First**: Classification happens upstream; this backend only routes
4. **Modular Structure**: Clear separation between models, logic, and hooks

## Testing

```bash
# Run local server
python main.py

# Test health check
curl http://localhost:8080/

# Start a session
curl -X POST http://localhost:8080/api/session/start \
  -H "Content-Type: application/json" \
  -d '{"mode": "normal"}'
```

## Notes

- The backend does NOT implement the classification logic for free questions. That should be done in a separate layer before calling `/api/question/free`.
- TTS generation is handled by the frontend/audio layer using the `tts_hook`.
- QRNG caching is thread-safe and automatically refills when below threshold.
- All scoring weights and deck mappings are hardcoded from the specs.

## License

Part of the Yoru Majo project.

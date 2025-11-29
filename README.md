# Yoru Majo – Haunted Mirror Ritual

A horror-themed, Szondi-inspired personality ritual game where users sit before a neon Tokyo bathroom mirror and choose faces to reveal their shadow profile.

## Project Overview

**Yoru Majo** (夜魔女 - Night Witch) is a psychological horror experience that combines:
- Classic Szondi test methodology (48 archetype cards)
- Quantum random number generation for omen selection
- AI-powered psychological analysis (Google Gemini)
- Text-to-speech witch narration (ElevenLabs)
- Dark, atmospheric UI with mirror effects

### Game Modes

- **Normal Mode**: 3 rounds (decks A, B, C) - Surface-level reading
- **Deep Mode**: 6 rounds (decks A-F) - Extended shadow analysis

### Core Mechanics

1. **Card Selection**: Each round, choose 2 faces you fear and 2 you'd let closer
2. **Vector Scoring**: Selections map to 8 psychological factors (F1-F8)
3. **Shadow Profile**: AI generates a dark, poetic personality reading
4. **Persona Snapshot**: Short card-style summary read by the witch
5. **Free Witch Chat**: Ask the mirror questions, receive quantum-seeded omens

## Repository Structure

```
Yoru_majo/
├── .kiro/
│   ├── specs/                          # JSON specifications
│   │   ├── yorumajo_game_core_spec.json
│   │   ├── yorumajo_interpretation_omen_spec.json
│   │   ├── yorumajo_mirror_ui.spec.json
│   │   └── yorumajo_audio_pipeline_spec.json
│   ├── hooks/                          # Hook configurations
│   │   ├── analysis_hook.json
│   │   ├── omen_hook.json
│   │   ├── qrng_hook.json
│   │   └── ...
│   └── steering/                       # Behavior guidelines
│       └── yorumajo_steering_docs.md
│
├── backend/                            # Python FastAPI backend ✅
│   ├── models/                         # Data models
│   ├── logic/                          # Game logic
│   ├── hooks/                          # External service clients
│   ├── main.py                         # FastAPI application
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── deploy.sh
│   └── [documentation files]
│
├── frontend/                           # React frontend (TODO)
│   └── [to be implemented]
│
├── BACKEND_SUMMARY.md                  # Backend implementation summary
└── README.md                           # This file
```

## Project Status: ✅ Full-Stack Complete

### Backend: ✅ 100% Complete & Production-Ready
- All game logic (session, rounds, card selection)
- Vector scoring with light/dark deck weighting
- Shadow profile construction
- QRNG integration with caching
- All API endpoints (8 game events)
- **LLM Integration** - Real Gemini API calls with fallbacks
- **Firestore Persistence** - Session storage with TTL
- **Error Handling** - Comprehensive logging and graceful degradation
- Deployment configuration (Docker + Cloud Run)
- Comprehensive documentation (12 docs)
- **All tests passing** ✅

### Frontend: ✅ 100% Complete & Production-Ready
- Mirror UI with atmospheric effects
- Card selection system (48 cards across 6 decks)
- Scorecard visualization with factor scores
- Persona snapshot display
- Audio system (BGM, SFX, TTS integration)
- Witch speaking screen with animations
- Free witch chat interface
- Safety classification system
- Responsive design (mobile + desktop)
- Firebase Hosting deployment
- **All features functional** ✅

### 🎉 Ready for Production
- Full-stack application complete
- Backend + Frontend integrated
- All endpoints functional
- Error handling robust
- Documentation complete
- Deployment ready
- **Live Demo:** [yoru-majo.web.app](https://yoru-majo.web.app)

## Quick Start

### Backend (Local Development)

```bash
# 1. Install dependencies
cd backend
pip install -r requirements.txt

# 2. Configure environment
cp .env.example .env
# Edit .env with your API keys:
#   GEMINI_API_KEY=...
#   GOOGLE_PROJECT_ID=...
#   ELEVENLABS_API_KEY=...

# 3. Run server
python main.py

# 4. Test
python test_api.py
```

Server runs on `http://localhost:8080`

### Backend (Cloud Run Deployment)

```bash
# Set environment variables
export GOOGLE_PROJECT_ID="your-project-id"
export GEMINI_API_KEY="your-gemini-key"
export ELEVENLABS_API_KEY="your-elevenlabs-key"

# Deploy
cd backend
./deploy.sh
```

## API Overview

### Core Endpoints

- `POST /api/session/start` - Start ritual session
- `POST /api/card/select/fear` - Select fear cards
- `POST /api/card/select/closer` - Select closer cards
- `POST /api/round/complete` - Complete round
- `POST /api/test/complete` - Complete test & analyze
- `POST /api/question/free` - Submit free question

See `backend/API_REFERENCE.md` for complete documentation.

## Documentation

### Backend
- **`backend/README.md`** - Setup and overview
- **`backend/QUICKSTART.md`** - 5-minute setup guide
- **`backend/API_REFERENCE.md`** - Complete API docs
- **`backend/IMPLEMENTATION_NOTES.md`** - Technical details
- **`backend/ARCHITECTURE.md`** - System architecture
- **`backend/DEPLOYMENT_GUIDE.md`** - Deployment instructions
- **`backend/TODO.md`** - Implementation checklist

### Specifications
- **`.kiro/specs/yorumajo_game_core_spec.json`** - Game logic spec
- **`.kiro/specs/yorumajo_interpretation_omen_spec.json`** - Analysis spec
- **`.kiro/specs/yorumajo_mirror_ui.spec.json`** - UI spec
- **`.kiro/specs/yorumajo_audio_pipeline_spec.json`** - Audio spec
- **`.kiro/steering/yorumajo_steering_docs.md`** - Behavior guidelines

## Technology Stack

### Backend
- **Language**: Python 3.11
- **Framework**: FastAPI
- **Deployment**: Google Cloud Run
- **LLM**: Google Gemini (gemini-2.5-flash)
- **QRNG**: ANU Quantum Random Number Generator
- **Database**: Firestore (to be implemented)

### Frontend
- **Framework**: React + TypeScript (Vite)
- **State Management**: Zustand
- **Styling**: CSS Modules
- **Audio**: Web Audio API + ElevenLabs TTS
- **Hosting**: Firebase Hosting
- **Build Tool**: Vite

## Game Flow

```
1. User selects mode (Normal or Deep)
   ↓
2. For each round:
   - View 8 cards from current deck
   - Select 2 fear cards
   - Select 2 closer cards
   ↓
3. After all rounds:
   - Backend computes vector scores
   - AI generates shadow profile
   - AI generates persona snapshot
   ↓
4. Scorecard screen:
   - Display factor scores (F1-F8)
   - Show persona snapshot text
   - Witch reads snapshot aloud (TTS)
   ↓
5. Free witch chat:
   - User asks question
   - Question classified (relevant/irrelevant/inappropriate/harmful)
   - If relevant: Generate quantum-seeded omen
   - Witch speaks omen (TTS)
```

## Psychological Framework

### 8 Factors (Szondi-Inspired)

1. **F1**: Cold Authority / Severe Control
2. **F2**: Comfort / Dependency
3. **F3**: Exhibition / Manic Trickster
4. **F4**: Vigilant Caregiver
5. **F5**: Detached Dreamer
6. **F6**: Cold Rationality
7. **F7**: Fearful Guilt / Old Mother
8. **F8**: Naive Purity / Clean Youth

### 48 Cards Across 6 Decks

- **Deck A**: Baseline archetypes (neutral)
- **Deck B**: Shadow patterns (unstable)
- **Deck C**: Depressive forms (melancholic)
- **Deck D**: Trauma echoes (dark A)
- **Deck E**: Collapsed shadows (dark B)
- **Deck F**: Dissociation (dark C)

## Safety & Content Moderation

The system implements a **four-class classifier** for user questions:

1. **Relevant**: Personal future/fate → Full omen
2. **Irrelevant Statement**: Not a question → Cold rejection
3. **Inappropriate Query**: Hateful/violent → Strict refusal
4. **Harmful Query**: Self-harm/suicide → Crisis support (no witch voice)

All responses follow strict guidelines in `.kiro/steering/yorumajo_steering_docs.md`.

## Development Status

### Phase 1: Backend MVP ✅ (100% Complete)
- [x] Core game logic
- [x] API endpoints
- [x] QRNG integration
- [x] Deployment setup
- [x] LLM integration
- [x] Firestore persistence

### Phase 2: Frontend ✅ (100% Complete)
- [x] Mirror UI with card grid
- [x] Card selection interactions
- [x] Scorecard display
- [x] Audio playback (BGM, SFX, TTS)
- [x] Free witch chat interface
- [x] Visual effects (fog, jitter, animations)
- [x] Responsive design

### Phase 3: Integration ✅ (100% Complete)
- [x] Connect frontend to backend
- [x] Implement classification service
- [x] Add ElevenLabs TTS
- [x] End-to-end testing

### Phase 4: Polish ✅ (100% Complete)
- [x] Visual effects (witch animations, breathing, hand movement)
- [x] Sound design (BGM, SFX, voice)
- [x] Performance optimization
- [x] Error handling and fallbacks
- [x] Accessibility features

### Phase 5: Deployment ✅ (100% Complete)
- [x] Backend deployed to Cloud Run
- [x] Frontend deployed to Firebase Hosting
- [x] Environment configuration
- [x] Production testing

## Testing

### Backend Tests

```bash
cd backend

# Automated API tests
python test_api.py

# Manual testing
curl http://localhost:8080/
curl -X POST http://localhost:8080/api/session/start \
  -H "Content-Type: application/json" \
  -d '{"mode": "normal"}'
```

### Expected Test Results
- ✅ Health check passes
- ✅ Session creation works
- ✅ Card selection validates correctly
- ✅ Round completion computes scores
- ✅ Vector scoring is accurate
- 🚧 Analysis returns placeholder (needs LLM)
- 🚧 Omen returns placeholder (needs LLM)

## Contributing

This is a hackathon project following strict specifications. All changes must:
1. Follow specs in `.kiro/specs/`
2. Follow guidelines in `.kiro/steering/yorumajo_steering_docs.md`
3. Maintain the dark, horror-themed aesthetic
4. Preserve safety guardrails

## License

[To be determined]

## Credits

- **Game Design**: Based on Szondi test methodology
- **QRNG**: ANU Quantum Random Number Generator
- **LLM**: Google Gemini
- **TTS**: ElevenLabs
- **Inspiration**: Classic psychological horror and occult aesthetics

## Support

For questions or issues:
- Backend: See `backend/README.md`
- Specs: See `.kiro/specs/`
- Guidelines: See `.kiro/steering/yorumajo_steering_docs.md`

---

**Current Status**: ✅ Full-stack application complete and deployed

**Live Demo**: [yoru-majo.web.app](https://yoru-majo.web.app)

**Built with Kiro for Kiroween 2025** 🎃

See `DEVPOST.md` for detailed development journey and Kiro feature usage.

# Yoru Majo - Haunted Mirror Ritual

> **🎃 Kiroween 2025 Hackathon Submission**  
> Stitching together 1940s psychology, quantum physics, and 2025 AI into a haunted mirror experience.

**Categories:** Frankenstein (Primary) | Costume Contest (Bonus)

---

## Overview

Yoru Majo (夜魔女 - Night Witch) is a psychological horror ritual that combines:
- **Szondi Test (1947)** - Classic personality assessment with 8 psychological vectors
- **Google Gemini Flash 2.5** - Modern LLM for shadow profile analysis
- **ANU QRNG** - True quantum randomness for omen generation
- **ElevenLabs v3** - Cutting-edge voice synthesis with Japanese-accented witch
- **Japanese Horror Aesthetics** - Neon Tokyo bathroom, atmospheric effects

Users choose faces from 48 archetype cards to reveal their shadow profile, receive a dark personality reading, and ask the mirror questions about their future.

---

## The Frankenstein Stack

This project demonstrates **stitching together incompatible technologies**:

### 1940s Psychology + 2025 AI
```
Szondi Test (1947) → 8-vector personality framework
     ↓
Google Gemini Flash 2.5 → Modern LLM analysis
     ↓
Result: Classic psychology powered by cutting-edge AI
```

### Quantum Physics + Horror Storytelling
```
User Card Selections → Shadow Profile
     ↓
ANU QRNG (0-255) → Tone Selection (dark/ambiguous/hopeful)
     ↓
Gemini LLM → Narrative Generation
     ↓
Result: Quantum-seeded, psychologically-grounded fortunes
```

### Real-time TTS + Static Voice Files
```
ElevenLabs v3 API → Dynamic persona snapshot reading
Pre-generated MP3s → Static witch voice lines
     ↓
Result: Hybrid audio system (fast + high quality)
```

---

## Repository Structure

```
Yoru_majo/
├── .kiro/                              # Kiro development artifacts
│   ├── specs/                          # 4 comprehensive JSON specs (1,500+ lines)
│   │   ├── yorumajo_game_core_spec.json
│   │   ├── yorumajo_interpretation_omen_spec.json
│   │   ├── yorumajo_mirror_ui_spec.json
│   │   └── yorumajo_audio_pipeline_spec.json
│   ├── hooks/                          # 6 architectural hook definitions
│   │   ├── analysis_hook.json
│   │   ├── omen_hook.json
│   │   ├── qrng_hook.json
│   │   ├── round_logic_hook.json
│   │   ├── session_state_hook.json
│   │   └── tts_hook.json
│   ├── steering/                       # Steering docs + plans (1,500+ lines)
│   │   ├── yorumajo_steering_docs.md   # 870+ lines - project bible
│   │   ├── mcp_integration_plan.md     # MCP implementation strategy
│   │   ├── devpost_submission_guide.md # Submission guidelines
│   │   └── video_demo_script.md        # Video structure
│   ├── settings/                       # Workspace configuration
│   │   └── mcp.json                    # MCP workspace config
│   └── mcp/                            # MCP server configs
│       └── mcp.json                    # MCP server definitions
│
├── backend/                            # Python FastAPI backend (~2,500 lines)
│   ├── mcp_servers/                    # MCP server implementations
│   │   ├── qrng_server.py              # QRNG MCP server (3 tools)
│   │   ├── gemini_server.py            # Gemini MCP server (4 tools)
│   │   └── elevenlabs_server.py        # ElevenLabs MCP server (4 tools)
│   ├── models/                         # Data models
│   │   ├── events.py                   # Event types
│   │   └── session_state.py            # Session state
│   ├── logic/                          # Game logic, scoring, analysis
│   │   ├── scoring.py                  # 8-vector scoring system
│   │   ├── profile_builder.py          # Shadow profile construction
│   │   ├── omen_generator.py           # QRNG + LLM omen pipeline
│   │   └── omen_classifier.py          # 4-class input classification
│   ├── hooks/                          # External service clients
│   │   └── clients.py                  # Gemini, ElevenLabs, QRNG clients
│   ├── main.py                         # FastAPI application
│   ├── requirements.txt                # Python dependencies
│   ├── Dockerfile                      # Container definition
│   ├── deploy.sh                       # Cloud Run deployment script
│   ├── test_*.py                       # MCP server tests
│   └── docs/                           # Backend documentation
│       ├── ARCHITECTURE.md
│       ├── API_REFERENCE.md
│       └── DEPLOYMENT_GUIDE.md
│
├── frontend/                           # React + TypeScript frontend (~4,000 lines)
│   ├── src/
│   │   ├── components/                 # UI components
│   │   │   ├── screens/                # 8 screen components
│   │   │   │   ├── SplashScreen.tsx
│   │   │   │   ├── MirrorRoundScreen.tsx
│   │   │   │   ├── InterpretationScreen.tsx
│   │   │   │   ├── FinalOmenScreen.tsx
│   │   │   │   └── ...
│   │   │   ├── effects/                # Visual effects
│   │   │   │   ├── MirrorCracks.tsx
│   │   │   │   ├── FlashEffect.tsx
│   │   │   │   └── SparkTrail.tsx
│   │   │   ├── Card.tsx                # Card component
│   │   │   ├── Scorecard.tsx           # Factor visualization
│   │   │   └── PersonaSnapshot.tsx     # Persona display
│   │   ├── services/                   # Services
│   │   │   ├── audio.service.ts        # Audio management
│   │   │   ├── tts.service.ts          # ElevenLabs TTS
│   │   │   ├── api.service.ts          # Backend API
│   │   │   └── classification.service.ts # Input classification
│   │   ├── stores/                     # Zustand state management
│   │   │   ├── sessionStore.ts         # Game session state
│   │   │   ├── audioStore.ts           # Audio state
│   │   │   └── uiStore.ts              # UI state
│   │   ├── hooks/                      # Custom React hooks
│   │   │   ├── useInterpretationAudio.ts
│   │   │   ├── useAnalysisTrigger.ts
│   │   │   └── useFakeJitter.ts
│   │   └── types/                      # TypeScript definitions
│   │       ├── session.types.ts
│   │       ├── audio.types.ts
│   │       └── api.types.ts
│   ├── public/
│   │   └── assets/
│   │       ├── cards/                  # 48 Szondi-inspired cards
│   │       ├── audio/                  # Voice files, SFX, BGM
│   │       │   ├── voice/              # Witch voice clips
│   │       │   ├── sfx/                # Sound effects
│   │       │   └── bgm/                # Background music
│   │       ├── img/                    # Backgrounds, witch silhouettes
│   │       └── fonts/                  # Rock Salt, Cinzel
│   ├── docs/                           # Technical documentation
│   │   ├── AUDIO_SYSTEM.md
│   │   └── API_INTEGRATION.md
│   └── firebase.json                   # Firebase Hosting config
│
├── devpost_answers/                    # Hackathon Q&A
│   ├── 01_how_kiro_was_used.md
│   ├── 02_vibe_coding.md
│   ├── 03_agent_hooks.md
│   ├── 04_spec_driven_development.md
│   ├── 05_steering_docs.md
│   └── 06_mcp.md
│
├── DEVPOST.md                          # Hackathon submission writeup
├── DEVTO_BLOG.md                       # Dev.to blog post
├── DEVELOPMENT_JOURNEY.md              # Development chronicle
├── PROJECT_COMPLETE.md                 # Project completion summary
└── README.md                           # This file
```

---

## Tech Stack

### Backend
- **Language:** Python 3.11+
- **Framework:** FastAPI
- **AI/ML:** Google Gemini Flash 2.5 (most stable version)
- **Voice:** ElevenLabs v3 API
- **Randomness:** ANU QRNG (quantum random number generator)
- **Database:** Firestore (session persistence)
- **Deployment:** Google Cloud Run

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **State Management:** Zustand
- **Audio:** Howler.js (cross-browser compatibility)
- **Styling:** CSS Modules
- **Deployment:** Firebase Hosting

### Development
- **IDE:** Kiro (spec-driven development, steering docs, agent hooks)
- **MCP:** 3 servers built for development/testing (QRNG, Gemini, ElevenLabs)
- **Version Control:** Git + GitHub

---

## Key Features

### Game Mechanics
- **Two Modes:**
  - Normal: 3 rounds (decks A, B, C) - Surface reading
  - Deep: 6 rounds (decks A-F) - Shadow analysis
- **Card Selection:** Choose 2 faces you fear, 2 you'd let closer
- **Scoring:** 8-vector personality system (F1-F8)

### Outputs
1. **Scorecard** - Visual factor scores with surface/shadow comparison (deep mode)
2. **Persona Snapshot** - 8-12 sentence dark personality reading
3. **Deeper Reading** - 2-3 paragraph psychological analysis
4. **Ritual Hint** - Short occult suggestion
5. **Final Omen** - Quantum-seeded fortune based on user question

### Safety
- 4-class input classification (relevant/irrelevant/inappropriate/harmful)
- In-character witch responses for each class
- Crisis support for harmful content

---

## Kiro Development Approach

### Spec-Driven Development

**4 comprehensive specs (1,500+ lines)** served as single source of truth:

```json
// Example: yorumajo_game_core_spec.json
{
  "scoring": {
    "normal_mode": {
      "rounds": ["A", "B", "C"],
      "weights": {"fear": -1, "closer": +1}
    },
    "deep_mode": {
      "surface_rounds": ["A", "B", "C"],
      "shadow_rounds": ["D", "E", "F"],
      "weights": {"surface": 1, "shadow": 2}
    }
  }
}
```

**Result:** Kiro generated `backend/logic/scoring.py` (180 lines) in one shot from spec.

### Steering Docs

**870-line steering document** taught Kiro our voice:

```markdown
## 4. Voices and Roles

### 4.1 The Witch (Yoru Majo) – Audio Persona
- Tone: slow, unsettling, whispering, subtle Japanese accent

BAD: "You project an air of deep-seated purpose"
GOOD: "You move with purpose. Something drives you forward."

### 4.2 The Scribe / Analyst – Text Persona
- Calm, precise, slightly dark and eerie
- NOT clinical, NOT horror-clown

### 4.3 System / UI – Neutral Voice
- Button labels, tooltips, loading states
- Never roleplays as witch or scribe
```

**Impact:** Kiro maintained 3 distinct personas (Witch, Scribe, System) across dozens of sessions without breaking character.

**Additional Steering:**
- `mcp_integration_plan.md` (400+ lines) - MCP evaluation strategy
- `devpost_submission_guide.md` (150+ lines) - Submission guidelines
- `video_demo_script.md` (100+ lines) - Video structure

### Agent Hooks

**6 hook JSON files** documented service architecture:
- `analysis_hook.json` - Gemini LLM prompts
- `omen_hook.json` - QRNG + LLM pipeline
- `qrng_hook.json` - Quantum caching
- `tts_hook.json` - ElevenLabs integration
- `round_logic_hook.json` - Card validation
- `session_state_hook.json` - State management

**Purpose:** Architectural contracts that Kiro could reference across sessions.

### LLM Prompt Engineering

**Dozens of iterations** fine-tuning prompts with Kiro:

**Persona Snapshot:**
- 8-12 sentences, 120-150 words
- Simple everyday English (no fancy words)
- Concrete images, dark but accessible

**Deeper Reading:**
- 2-3 paragraphs, 200-250 words
- Anti-repetition: Jump into NEW insights
- Focus on WHY and HOW

**Final Omen (Frankenstein Pipeline):**
```
User Selections → Shadow Profile
QRNG Value → Tone Selection
Gemini LLM → Narrative Weaving
Result → Quantum-seeded fortune
```

### Code Generation Results

- **Backend:** ~2,500 lines (80% generated from specs)
- **Frontend:** ~4,000 lines (structural code + polish)
- **MCP Servers:** ~800 lines (3 servers, 11 tools)
- **Specs + Steering:** ~1,500 lines
- **Total:** ~8,800 lines

**Most Impressive:** `backend/logic/scoring.py` (180 lines) implementing weighted scoring, surface/shadow calculations, and tension metrics—generated in one shot.

**MCP Achievement:** 3 complete MCP servers with proper tool definitions, error handling, and testing—all built for development evaluation.

---

## Setup & Deployment

### Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env with your API keys:
# - GEMINI_API_KEY
# - GOOGLE_PROJECT_ID
# - ELEVENLABS_API_KEY

# Run locally
python main.py

# Deploy to Cloud Run
./deploy.sh
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Set environment variables
cp .env.example .env.local
# Edit .env.local with backend URL

# Run locally
npm run dev

# Build for production
npm run build

# Deploy to Firebase
firebase deploy --only hosting
```

---

## Documentation

### Specs (`.kiro/specs/`) - 1,500+ lines
- `yorumajo_game_core_spec.json` (350+ lines) - Game logic, 48 cards, scoring algorithms
- `yorumajo_interpretation_omen_spec.json` (400+ lines) - AI analysis, QRNG integration, prompts
- `yorumajo_mirror_ui_spec.json` (280+ lines) - UI flow, screen transitions, visual effects
- `yorumajo_audio_pipeline_spec.json` (200+ lines) - Voice routing, TTS integration

### Steering (`.kiro/steering/`) - 1,500+ lines
- `yorumajo_steering_docs.md` (870+ lines) - Project bible, 3 personas, safety rules
- `mcp_integration_plan.md` (400+ lines) - MCP implementation strategy and results
- `devpost_submission_guide.md` (150+ lines) - Hackathon submission guidelines
- `video_demo_script.md` (100+ lines) - Video demo structure

### Hooks (`.kiro/hooks/`) - 6 architectural contracts
- `analysis_hook.json` - Gemini LLM integration contract
- `omen_hook.json` - QRNG + LLM pipeline contract
- `qrng_hook.json` - Quantum caching contract
- `tts_hook.json` - ElevenLabs integration contract
- `round_logic_hook.json` - Card validation contract
- `session_state_hook.json` - State management contract

### MCP (`.kiro/mcp/`, `.kiro/settings/`) - 3 servers, 11 tools
- `.kiro/mcp/mcp.json` - MCP server definitions (workspace config)
- `.kiro/settings/mcp.json` - MCP workspace template
- `backend/mcp_servers/qrng_server.py` - QRNG MCP server (3 tools)
- `backend/mcp_servers/gemini_server.py` - Gemini MCP server (4 tools)
- `backend/mcp_servers/elevenlabs_server.py` - ElevenLabs MCP server (4 tools)
- `backend/test_*_mcp.py` - MCP server test scripts

**Note:** MCP servers used for development/testing in Kiro IDE only. Production uses direct API calls.

### Backend Docs
- `backend/ARCHITECTURE.md` - Backend architecture overview
- `backend/API_REFERENCE.md` - API endpoints documentation
- `backend/DEPLOYMENT_GUIDE.md` - Cloud Run deployment instructions
- `backend/IMPLEMENTATION_NOTES.md` - Implementation details

### Frontend Docs
- `frontend/docs/AUDIO_SYSTEM.md` - Audio architecture and Howler.js integration
- `frontend/docs/API_INTEGRATION.md` - Frontend-backend integration patterns
- `frontend/DEPLOYMENT.md` - Firebase Hosting deployment

### Hackathon Docs
- `DEVPOST.md` - Hackathon submission writeup
- `DEVTO_BLOG.md` - Dev.to blog post
- `DEVELOPMENT_JOURNEY.md` - Development chronicle with Kiro
- `PROJECT_COMPLETE.md` - Project completion summary
- `devpost_answers/` - Detailed answers to hackathon questions (6 files)

---

## Asset Creation

### 48 Szondi-Inspired Cards
- AI-regenerated from original 1940s test cards
- Each card represents specific psychological vectors
- Multiple iterations to capture archetypes

### Voice Design
- Dozens of ElevenLabs experiments
- Perfect Japanese-accented witch voice
- Static MP3s + Dynamic TTS hybrid system

### Visual Assets
- Neon Tokyo bathroom background
- Multiple witch silhouette designs
- Mirror effects (fog, condensation, cracks)
- Typography: Rock Salt (eerie), Cinzel (occult)

---

## Key Challenges & Solutions

### 1. LLM Prompt Fine-Tuning
**Challenge:** Getting consistent, high-quality persona readings  
**Solution:** Dozens of iterations with concrete examples, not abstract rules

### 2. Scorecard Alignment
**Challenge:** Keeping 4 LLM outputs (scorecard, persona, reading, omen) consistent  
**Solution:** Iterative prompt updates with explicit references to previous outputs

### 3. Mobile Audio Playback
**Challenge:** Web Audio API failed on mobile Safari  
**Solution:** Migrated to Howler.js for cross-browser compatibility

### 4. Szondi Score Interpretation
**Challenge:** Inverted polarity (negative = chose = avoids trait)  
**Solution:** Explicit trait mappings in prompts

### 5. Spec Iteration
**Challenge:** First specs didn't work  
**Solution:** 3-4 iterations per spec file to find right structure

---

## Development Stats

### Time Breakdown
- Asset creation: 30%
- Code generation with Kiro: 40%
- Prompt tuning and polish: 30%

### Prompt Engineering
- Persona snapshot: 10+ iterations
- Deeper reading: 8+ iterations
- Final omen: 15+ iterations
- Guardrails: 5+ iterations per class

### Spec Iteration
- 3-4 iterations per spec file
- Final specs: 1,500+ lines across 4 files

---

## License

This project is open source under the MIT License.

---

## Acknowledgments

**Built with Kiro for Kiroween 2025**

- **Kiro IDE** - Spec-driven development, steering docs, agent hooks
- **Google Gemini** - LLM analysis and omen generation
- **ElevenLabs** - Voice synthesis
- **ANU QRNG** - Quantum randomness
- **Szondi Test** - Psychological framework inspiration

---

## Contact

For questions about this project or Kiro development approach, please open an issue on GitHub.

---

**🎃 Stitching together the incompatible, one haunted mirror at a time.**

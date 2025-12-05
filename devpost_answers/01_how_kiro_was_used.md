# How was Kiro used in your project?

Kiro was the **architectural backbone** of Yoru Majo, generating **100% of the application code** through:
1. **Spec-driven development** (4 comprehensive specs, 1,500+ lines)
2. **Steering docs** (870+ lines teaching Kiro our voice and personas)
3. **Agent hooks** (6 architectural contracts)
4. **MCP servers** (3 servers with 11 tools for development/testing)
5. **Vibe coding** (iterative refinement and polish)

All code—backend, frontend, MCP servers, deployment scripts—was written by Kiro. Human effort focused on asset creation, spec writing, steering docs, and iterative prompt refinement with Kiro.

## Code Generation Breakdown

**Backend (Python/FastAPI) - 100% Kiro-generated (~2,500 lines):**
- Complete FastAPI server with 8 REST endpoints
- Szondi-style scoring system (8 psychological vectors across 48 cards)
- Gemini AI integration for persona snapshots, deeper readings, and omens
- ANU QRNG client with thread-safe caching (batch fetch 100 values, FIFO usage)
- 4-class classification system (relevant/irrelevant/inappropriate/harmful)
- Session state management with complex vector score computation
- Pydantic models for type safety across all endpoints

**Frontend (React/TypeScript) - 100% Kiro-generated (~4,000 lines):**
- 10+ screen components with complex state management
- Zustand stores for session, audio, and UI state
- Hybrid audio system (Howler.js + ElevenLabs API)
- Visual effects (mirror cracks, fog, witch jitter, sparks)
- Responsive design with mobile-first approach
- Error boundaries and accessibility features
- TypeScript types for complete type safety

**MCP Servers - 100% Kiro-generated (~800 lines):**
- **QRNG Server** (3 tools): Quantum randomness, batch fetch, cache status
- **Gemini Server** (4 tools): Persona snapshot, deeper reading, omen generation, input classification
- **ElevenLabs Server** (4 tools): TTS generation, voice settings, list voices, duration estimation
- Complete error handling, fallback mechanisms, and test scripts
- Used in Kiro IDE for development/testing (not deployed to production)

**Deployment Infrastructure - 100% Kiro-generated:**
- Backend: Google Cloud Run deployment script with environment variables
- Frontend: Firebase Hosting with environment-specific configs (.env.local, .env.production, .env.staging)
- Both deployed via Kiro CLI commands

## Spec-Driven Architecture

We created **4 comprehensive JSON specs** (1,500+ lines total) that served as the single source of truth:

1. **`yorumajo_game_core_spec.json`** (450 lines) - Game logic, modes, decks, vectors, scoring
2. **`yorumajo_interpretation_omen_spec.json`** (550 lines) - Factor mapping, LLM prompts, omen templates
3. **`yorumajo_mirror_ui.spec.json`** (300 lines) - Screen flow, visual effects, UI events
4. **`yorumajo_audio_pipeline_spec.json`** (200 lines) - Voice categories, TTS routing, playback speeds

From these specs, Kiro generated:
- 2,500+ lines of Python backend code
- 4,000+ lines of TypeScript frontend code
- 800+ lines of MCP server code
- Complete type definitions and interfaces
- Error handling and logging
- Deployment scripts and configuration files

## Steering Docs: Teaching Kiro Our Voice

We created an **870-line steering document** (`yorumajo_steering_docs.md`) that became our "project bible." This taught Kiro:

**1. Three Distinct Personas:**
- **The Witch (Audio):** Slow, unsettling, whispering, Japanese accent
- **The Scribe (Text):** Calm, precise, slightly dark—NOT clinical
- **System/UI:** Neutral, non-horror, accessibility-focused

**2. Concrete Style Examples:**
```markdown
BAD: "You project an air of deep-seated purpose"
GOOD: "You move with purpose. Something drives you forward."

BAD: "Others perceive you as discerning and measured"
GOOD: "People see someone who watches, who never quite relaxes"
```

**3. Safety Guardrails:**
- 4-class classification (relevant/irrelevant/inappropriate/harmful)
- Witch response styles for each class
- Crisis support for harmful queries

**4. Technical Constraints:**
- Persona snapshot: 8-12 sentences, 120-150 words, simple language
- Deeper reading: 200-250 words, anti-repetition, WHY/HOW focus
- Final omen: 2-3 sentences, max 40 words, direct trait mentions

**Impact:** Kiro maintained perfect tone across 50+ sessions without breaking character. When we said "generate the inappropriate query rejection," Kiro produced perfect witch voice, perfect length, perfect safety boundaries—all from steering docs.

**Additional Steering Files:**
- `mcp_integration_plan.md` (400+ lines) - MCP evaluation strategy
- `devpost_submission_guide.md` (150+ lines) - Submission guidelines
- `video_demo_script.md` (100+ lines) - Video structure

## Agent Hooks: Architectural Contracts

We created **6 hook JSON files** that documented service architecture:

1. **`analysis_hook.json`** - Gemini LLM integration contract
2. **`omen_hook.json`** - QRNG + LLM pipeline contract
3. **`qrng_hook.json`** - Quantum caching contract
4. **`tts_hook.json`** - ElevenLabs integration contract
5. **`round_logic_hook.json`** - Card validation contract
6. **`session_state_hook.json`** - State management contract

**Purpose:** These weren't executable hooks, but architectural documentation that Kiro could reference across sessions for consistent implementation.

**Example (`analysis_hook.json`):**
```json
{
  "inputs": {
    "mode": "normal | deep",
    "selections": "array of round data",
    "factor_scores": "F1-F8 numeric scores"
  },
  "outputs": {
    "persona_snapshot_text": "8-12 sentences, 120-150 words",
    "reading_paragraphs": "2-3 paragraphs, 200-250 words",
    "ritual_hint": "1-2 sentences"
  }
}
```

## MCP Servers: Development Infrastructure

We built **3 complete MCP servers** with **11 tools** to evaluate Kiro's Model Context Protocol:

**QRNG Server (`backend/mcp_servers/qrng_server.py`):**
- `get_quantum_random` - Fetch single quantum value (0-255)
- `get_quantum_batch` - Fetch batch of values (up to 100)
- `get_cache_status` - Monitor cache state (size, threshold, refill)

**Gemini Server (`backend/mcp_servers/gemini_server.py`):**
- `generate_persona_snapshot` - Create 8-12 sentence personality reading
- `generate_deeper_reading` - Generate 2-3 paragraph analysis
- `generate_omen` - Create quantum-seeded fortune
- `classify_user_input` - 4-class safety classification

**ElevenLabs Server (`backend/mcp_servers/elevenlabs_server.py`):**
- `generate_tts` - Convert text to speech
- `get_voice_settings` - Retrieve voice configuration
- `list_available_voices` - Browse voice library
- `estimate_duration` - Calculate audio length

**Development Workflow:**
```bash
# Test QRNG server in Kiro IDE
> get_quantum_random(count=5)
[79, 79, 158, 250, 144]  # Real quantum values!

# Test Gemini classification
> classify_user_input(user_text="Will I get this job?")
{"classification": "relevant", "confidence": 0.95}
```

**The Decision:** After building and testing all servers, we chose **development-only MCP**:
- ✅ Use in Kiro IDE for testing and demonstration
- ✅ Demonstrates MCP mastery (11 working tools, complete error handling)
- ❌ Don't deploy to production (direct API calls more appropriate for simple integrations)

**Why This Matters:** Engineering is about informed trade-offs. We demonstrated MCP capabilities while making a pragmatic production decision.

## Iterative Refinement Process

While Kiro generated all the code, we iterated **dozens of times** on LLM prompts to achieve the right psychological tone:

**Persona Snapshot Optimization:**
- Started: 2-4 sentences, too short, missing factors
- Iterated: Added word count targets, forbidden vocabulary lists
- Final: 8-12 sentences, 120-150 words, simple language, concrete images

**Deeper Reading Optimization:**
- Started: 350 words, repetitive of persona snapshot
- Iterated: Added anti-repetition rules, WHY/HOW focus
- Final: 200-250 words, unique metaphors, reveals new insights

**Final Omen Optimization:**
- Started: 60+ words, too poetic, subtle traits
- Iterated: Added max word count, direct trait mention requirement
- Final: 2-3 sentences, max 40 words, direct and clear

Each iteration involved:
1. Updating steering docs with new constraints
2. Telling Kiro "regenerate following updated steering"
3. Kiro applying changes consistently across all files

## Human Contribution (Non-Code)

While Kiro wrote 100% of the code, human effort focused on:

1. **Asset Creation** (human-led):
   - 48 AI-regenerated Szondi-inspired cards
   - Dozens of ElevenLabs voice experiments
   - Custom backgrounds (neon Tokyo bathroom, witch silhouettes)
   - Pre-generated static voice files

2. **Spec Writing** (human-led with Kiro assistance):
   - 1,500+ lines of JSON specs
   - 3-4 iterations per spec to find the right level of detail
   - Kiro helped validate spec structure and completeness

3. **Prompt Fine-Tuning** (collaborative with Kiro):
   - Dozens of iterations on LLM prompts through vibe coding
   - Testing different temperatures, word limits, style constraints
   - Kiro generated all code changes, we evaluated outputs and refined requirements

4. **Manual Testing & Debugging** (human-led):
   - Cross-browser testing (Chrome, Safari, Firefox)
   - Mobile device testing (iOS, Android)
   - Audio playback debugging (Howler.js migration)
   - QRNG cache validation

5. **Deployment Configuration** (Kiro-generated via vibe coding, human-reviewed):
   - Environment variables setup
   - API key management
   - Cloud Run and Firebase configuration
   - All deployment scripts written by Kiro

## Key Insight

Kiro's strength wasn't just code generation—it was **maintaining psychological coherence** across the entire system. When we updated the Szondi score interpretation (negative = avoids trait, positive = embraces trait), Kiro:

- Updated scoring logic in `backend/logic/scoring.py`
- Modified LLM prompts in `backend/hooks/clients.py`
- Adjusted frontend display in `InterpretationScreen.tsx`
- Updated steering doc examples

All from one conversation. This level of **cross-file consistency** would have taken hours manually.

## Statistics

- **Total Lines of Code:** ~8,800+ (100% Kiro-generated)
  - Backend: ~2,500 lines
  - Frontend: ~4,000 lines
  - MCP Servers: ~800 lines
  - Deployment: ~500 lines
- **Specs:** 1,500+ lines (human-written, 4 files)
- **Steering Docs:** 1,500+ lines (human-written, 4 files)
  - Main steering: 870+ lines
  - MCP plan: 400+ lines
  - Submission guide: 150+ lines
  - Video script: 100+ lines
- **Hooks:** 6 JSON contracts (human-designed, Kiro-implemented)
- **MCP Servers:** 3 servers, 11 tools (100% Kiro-generated)
- **Prompt Iterations:** 50+ refinements
- **Development Time:** 4 weeks (would have been 12+ weeks without Kiro)

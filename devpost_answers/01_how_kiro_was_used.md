# How was Kiro used in your project?

Kiro was the **architectural backbone** of Yoru Majo, generating **100% of the application code** through both spec-driven development and vibe coding. All code—backend, frontend, deployment scripts—was written by Kiro. Human effort focused on asset creation, spec writing, and iterative prompt refinement with Kiro.

## Code Generation Breakdown

**Backend (Python/FastAPI) - 100% Kiro-generated:**
- Complete FastAPI server with 8 REST endpoints
- Szondi-style scoring system (8 psychological vectors across 48 cards)
- Gemini AI integration for persona snapshots, deeper readings, and omens
- ANU QRNG client with thread-safe caching (batch fetch 100 values, FIFO usage)
- 4-class classification system (relevant/irrelevant/inappropriate/harmful)
- Session state management with complex vector score computation
- Pydantic models for type safety across all endpoints

**Frontend (React/TypeScript) - 100% Kiro-generated:**
- 10+ screen components with complex state management
- Zustand stores for session, audio, and UI state
- Hybrid audio system (Howler.js + ElevenLabs API)
- Visual effects (mirror cracks, fog, witch jitter, sparks)
- Responsive design with mobile-first approach
- Error boundaries and accessibility features
- TypeScript types for complete type safety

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
- 3,500+ lines of TypeScript frontend code
- 1,000+ lines of CSS styling
- Complete type definitions and interfaces
- Error handling and logging
- Deployment scripts and configuration files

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

- **Total Lines of Code:** ~7,000+ (100% Kiro-generated)
- **Specs:** 1,500+ lines (human-written)
- **Steering Docs:** 870+ lines (human-written)
- **Hooks:** 6 JSON contracts (human-designed, Kiro-implemented)
- **Prompt Iterations:** 50+ refinements
- **Development Time:** 2 weeks (would have been 6-8 weeks without Kiro)

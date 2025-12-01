# Yoru Majo - Development Journey with Kiro

> **🎃 Kiroween 2025 Submission**  
> A chronicle of building a psychological horror ritual with Kiro as co-architect

**Project Duration**: 4 weeks  
**Final Status**: ✅ Complete and Production-Ready  
**Live Demo**: *(Shared privately with judges)*

---

## Overview

This document chronicles our development journey building Yoru Majo with Kiro IDE, demonstrating **next-level usage** of:
- Spec-driven development (4 comprehensive specs, 1,500+ lines)
- Steering docs (450+ lines teaching Kiro our voice)
- Agent hooks (6 architectural contracts)
- Iterative prompt engineering (dozens of LLM prompt refinements)

---

## Week 1: Foundation & Spec Iteration

### Asset Creation (Human-Led)

**48 Szondi-Inspired Cards**
- Started with original 1940s Szondi test images
- Used AI to regenerate modern interpretations
- Multiple iterations to capture psychological archetypes
- Each card mapped to specific personality vectors

**Voice Design**
- Experimented with dozens of ElevenLabs voice combinations
- Tested different accents, speeds, emotional tones
- Found perfect Japanese-accented witch voice
- Generated static MP3s for common phrases

**Visual Assets**
- Custom neon Tokyo bathroom background
- Multiple witch silhouette designs
- Mirror effect overlays (fog, condensation, cracks)
- Typography selection: Rock Salt, Cinzel

### Spec Development (Iterative Process)

**Initial Attempt**: Too vague → Kiro generated inconsistent code

**Second Attempt**: Too detailed → Specs became unreadable

**Third Attempt**: Wrong abstractions → Had to refactor

**Final Specs (1,500+ lines across 4 files)**:
1. `yorumajo_game_core_spec.json` (350+ lines)
   - 48 cards across 6 decks
   - Szondi-style selection logic
   - Scoring algorithms with light/dark weighting

2. `yorumajo_interpretation_omen_spec.json` (400+ lines)
   - Factor scoring formulas
   - Shadow profile construction
   - Persona snapshot generation
   - QRNG-based omen selection

3. `yorumajo_mirror_ui_spec.json` (280+ lines)
   - Screen flow and transitions
   - Card grid layouts
   - Visual effects triggers

4. `yorumajo_audio_pipeline_spec.json` (200+ lines)
   - Static vs dynamic voice routing
   - ElevenLabs integration
   - Playback rate specifications

**Key Learning**: Spec-driven development is powerful, but finding the right spec takes experimentation.

---

## Week 2: Core Implementation with Kiro

### Steering Docs: Teaching Kiro Our Voice

**Created 450-line steering document** with concrete examples:

```markdown
## 4. Voices and Roles

### 4.1 The Witch (Yoru Majo) – Audio Persona
BAD: "You project an air of deep-seated purpose"
GOOD: "You move with purpose. Something drives you forward."

### 4.2 The Scribe / Analyst – Text Persona  
BAD: "Others perceive you as discerning"
GOOD: "People see someone who watches, never quite relaxes"
```

**Impact**: Kiro maintained 3 distinct personas across dozens of sessions without breaking character.

### Code Generation from Specs

**Backend (~2,500 lines Python)**

Most Impressive Generation:
```python
# backend/logic/scoring.py (180 lines)
# Generated in ONE SHOT from spec formulas
def compute_vector_scores(mode, selections):
    if mode == "normal":
        return sum(s.weight for s in selections) / len(rounds)
    else:  # deep
        surface = sum(s.weight for s in surface_selections)
        shadow = sum(s.weight for s in shadow_selections)
        return (surface * 1 + shadow * 2) / 3
```

**Frontend (~4,000 lines TypeScript + React)**
- 8 screen components
- Audio/TTS services
- State management (Zustand)
- Animation systems

**Kiro Generated**: ~80% of structural code  
**Human Refined**: Prompts, assets, animations, polish

### Agent Hooks: Architectural Documentation

**6 hook JSON files** as service contracts:

```json
// analysis_hook.json
{
  "inputs": {
    "mode": "normal | deep",
    "selections": "array of round data",
    "factor_scores": "F1-F8 numeric scores"
  },
  "outputs": {
    "persona_snapshot_text": "8-12 sentences, 120-150 words",
    "reading_paragraphs": "2-3 paragraphs, 200-250 words"
  }
}
```

**Purpose**: Kiro could reference hooks across sessions for consistent architecture.

---

## Week 3: LLM Prompt Engineering (The Secret Sauce)

### Persona Snapshot Prompts (10+ Iterations)

**Iteration 1**: Too clinical  
**Iteration 2**: Too poetic  
**Iteration 3**: Too vague  
**Iteration 4**: Too repetitive  
...  
**Iteration 10**: ✅ Perfect balance

**Final Prompt Strategy**:
```python
system_prompt = (
    "CRITICAL RULES:\n"
    "1. Use ONLY simple, everyday English words\n"
    "2. NO fancy vocabulary: no 'perceptible', 'discerning'\n"
    "3. Short sentences ONLY. Maximum 15 words\n"
    "4. Concrete images, not abstract concepts\n\n"
    "BAD: 'You project an air of deep-seated purpose'\n"
    "GOOD: 'You move with purpose. Something drives you forward.'\n"
)
```

**Key Insight**: Concrete examples > abstract rules

### Deeper Reading Prompts (8+ Iterations)

**Challenge**: Expand on persona snapshot WITHOUT repeating it

**Solution**:
```python
reading_prompt = (
    "CRITICAL: Do NOT repeat persona_snapshot_text verbatim\n"
    "Jump straight into NEW insights, consequences, patterns\n"
    "Explain WHY these patterns exist and HOW they affect life\n"
    "Use completely different metaphors\n"
)
```

### Final Omen Prompts (15+ Iterations)

**The Frankenstein Pipeline**:
```
User Card Selections → Shadow Profile
QRNG Value (0-255) → Tone Selection (dark/ambiguous/hopeful)
Gemini LLM → Narrative Weaving
Result → Quantum-seeded, psychologically-grounded fortune
```

**Prompt Evolution**:
- Iteration 1-5: Too long (60+ words)
- Iteration 6-10: Too generic
- Iteration 11-13: Wrong tone
- Iteration 14-15: ✅ Perfect (2-3 sentences, 40 words max)

### Guardrails Prompts (5+ Iterations per Class)

**4-Class Classification**:
- `relevant` → Full omen with TTS
- `irrelevant_statement` → Cold rejection
- `inappropriate_query` → Angry refusal + scream SFX
- `harmful_query` → Witch silent, crisis support

**Witch Response Fine-Tuning**:
```python
inappropriate_rejection_prompt = (
    "You are FURIOUS. Respond with SHORT (5-10 words MAX), "
    "HARSH, ANGRY rejection. Use dark imagery. NO politeness."
)
```

---

## Week 4: Polish, Testing & Deployment

### Scorecard Alignment Challenge

**Problem**: 4 different LLM outputs (scorecard, persona, reading, omen) telling different stories

**Solution**: Iterative prompt updates with Kiro
1. Added explicit score-to-trait mappings
2. Included example outputs
3. Tested, identified mismatches
4. Refined prompts
5. Repeated until consistent

**Result**: All outputs now tell the same psychological story

### Mobile Challenges

**Audio Playback Issue**:
- Initial: Web Audio API failed on mobile Safari
- Solution: Migrated to Howler.js
- Side effect: Dynamic jitter stopped working
- Final: Static fake jitter (time-based)

**Touch Events**:
- Tap highlight removal (WebKit-specific)
- Gesture handling
- Responsive design adjustments

### Vibe Coding: Real-Time Polish

**Example Session** (20+ micro-adjustments):
```
Me: "Witch hand animation too fast"
Kiro: [Adjusts keyframes 6s → 10s]

Me: "Make it random, not repetitive"
Kiro: [Generates 8 irregular keyframes]

Me: "Too much movement, whisper-soft"
Kiro: [Reduces ±6px → ±1px]
```

**Result**: Organic, subtle animation through iterative conversation

---

## Development Statistics

### Time Breakdown
- **Asset creation**: 30% (cards, voice, backgrounds)
- **Code generation with Kiro**: 40% (specs, steering, generation)
- **Prompt tuning and polish**: 30% (LLM prompts, animations, UX)

### Code Metrics
- **Backend**: ~2,500 lines (Python)
- **Frontend**: ~4,000 lines (TypeScript + React)
- **Specs + Steering**: ~1,500 lines (JSON + Markdown)
- **Documentation**: 15+ comprehensive docs
- **Total**: ~8,000 lines

### Iteration Counts
- **Spec iterations**: 3-4 per spec file
- **Persona snapshot prompts**: 10+ iterations
- **Deeper reading prompts**: 8+ iterations
- **Final omen prompts**: 15+ iterations
- **Guardrails prompts**: 5+ iterations per class
- **UI polish sessions**: 100+ micro-adjustments

---

## The Frankenstein Stack

### Technologies Stitched Together

**1940s Psychology + 2025 AI**
- Szondi Test (1947) → 8-vector personality framework
- Google Gemini Flash 2.5 → Modern LLM analysis
- Result: Classic psychology powered by cutting-edge AI

**Quantum Physics + Horror Storytelling**
- ANU QRNG → True quantum randomness
- User selections → Shadow profile
- Gemini LLM → Narrative generation
- Result: Scientifically unpredictable fortunes

**Real-time TTS + Static Voice Files**
- ElevenLabs v3 API → Dynamic persona readings
- Pre-generated MP3s → Static witch lines
- Result: Hybrid audio system (fast + high quality)

**Japanese Horror + Web Technologies**
- J-Horror aesthetics → Neon Tokyo, witch silhouettes
- React + TypeScript → Modern web framework
- Result: Atmospheric horror in browser

---

## Key Achievements

### 🧟 Frankenstein: Stitching Incompatible Technologies

Successfully combined:
- 1940s Szondi Test + 2025 Gemini AI
- Quantum physics (QRNG) + Horror storytelling
- Real-time TTS + Static voice files
- Japanese horror + Modern web tech

**The Frankenstein Moment**: Final omen generation pipeline where quantum randomness, psychological analysis, and AI narrative generation create something unexpectedly alive.

### 👻 Costume: Polished Horror UI

- 48 custom AI-regenerated cards
- Dozens of voice experiments → Perfect witch
- Atmospheric effects (fog, condensation, cracks)
- Smooth animations (breathing, hand movement, jitter)
- Responsive design (mobile + desktop)
- Accessibility features

### 🎯 Kiro Mastery: Next-Level Development

- **Spec-driven code generation**: 80% of structural code from specs
- **Steering docs**: 3 distinct personas maintained across sessions
- **Iterative prompt engineering**: Dozens of refinements
- **Architectural hooks**: Service contracts across sessions
- **Vibe coding**: 100+ micro-adjustments for polish

---

## What We Learned

### 1. Prompt Fine-Tuning is an Art
Getting LLM outputs right took dozens of iterations. Concrete examples beat abstract rules every time.

### 2. Asset Quality Matters
30% of project time on assets (cards, voice, backgrounds). A perfectly coded app with mediocre assets feels mediocre.

### 3. Spec Iteration is Crucial
Myth: Write perfect spec → Generate perfect code  
Reality: Write spec → Generate → Find gaps → Rewrite → Repeat

### 4. Mobile is Hard
20% of development time on mobile-specific issues (audio, touch, responsive design).

### 5. Scorecard Alignment Requires Careful Prompt Engineering
Keeping 4 LLM outputs consistent requires deliberate prompt architecture with explicit references.

---

## Production Deployment

### Backend (Google Cloud Run)
```bash
gcloud run deploy yoru-majo-backend \
  --source . \
  --region=europe-west1 \
  --allow-unauthenticated \
  --set-env-vars="GEMINI_API_KEY=...,ELEVENLABS_API_KEY=..."
```

### Frontend (Firebase Hosting)
```bash
npm run build
firebase deploy --only hosting
```

### Status: ✅ Live and Production-Ready

---

## Repository Structure

```
Yoru_majo/
├── .kiro/                              # Kiro development artifacts
│   ├── specs/                          # 4 comprehensive specs (1,500+ lines)
│   ├── hooks/                          # 6 architectural hooks
│   └── steering/                       # 450+ line steering doc
├── backend/                            # Python FastAPI (~2,500 lines)
├── frontend/                           # React + TypeScript (~4,000 lines)
├── DEVPOST.md                          # Hackathon submission
├── DEVELOPMENT_JOURNEY.md              # This file
└── PROJECT_COMPLETE.md                 # Final summary
```

---

## Evidence of Kiro Usage

### Specs (`.kiro/specs/`)
- `yorumajo_game_core_spec.json` (350+ lines)
- `yorumajo_interpretation_omen_spec.json` (400+ lines)
- `yorumajo_mirror_ui_spec.json` (280+ lines)
- `yorumajo_audio_pipeline_spec.json` (200+ lines)

### Hooks (`.kiro/hooks/`)
- `analysis_hook.json` - Gemini LLM integration
- `omen_hook.json` - QRNG + LLM pipeline
- `qrng_hook.json` - Quantum caching
- `tts_hook.json` - ElevenLabs integration
- `round_logic_hook.json` - Card validation
- `session_state_hook.json` - State management

### Steering (`.kiro/steering/`)
- `yorumajo_steering_docs.md` (450+ lines)
- `devpost_submission_guide.md` (submission guidelines)

### Documentation (15+ files)
- Technical architecture docs
- API references
- Deployment guides
- Implementation notes

---

## Conclusion

Yoru Majo demonstrates **next-level Kiro usage** by:

1. **Combining multiple features synergistically**
   - Specs for structure
   - Steering for voice
   - Hooks for architecture
   - Vibe coding for polish

2. **Pushing Kiro's limits**
   - 450-line steering doc
   - 4 interconnected specs
   - Complex psychological algorithms
   - Dozens of LLM prompt iterations

3. **Making architectural decisions**
   - Evaluated MCP thoughtfully
   - Chose simplicity when appropriate
   - Documented reasoning

This isn't just "Kiro generated my code"—it's **"Kiro became my co-architect."**

---

**Total Investment**: 4 weeks  
**Lines of Code**: ~8,000  
**Documentation**: 15+ files  
**Kiro Sessions**: 50+ sessions  
**Prompt Iterations**: 50+ refinements  
**Production Status**: ✅ Live

**Built with Kiro for Kiroween 2025** 🎃

*Stitching together the incompatible, one haunted mirror at a time.*

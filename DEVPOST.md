# Yoru Majo - Kiro Development Journey

## How We Used Kiro to Build a Horror-Themed Psychological Ritual

Yoru Majo (Night Witch) is a Szondi-inspired personality test wrapped in Japanese horror aesthetics. Building this required managing complex psychological logic, multi-persona voice systems, quantum randomness, and real-time TTS synthesis. Here's how we leveraged Kiro's advanced features to make it happen.

---

## 🎯 Spec-Driven Development: The Foundation

### Our Approach

We structured the project around **4 comprehensive JSON specs** that served as the single source of truth:

1. **`yorumajo_game_core_spec.json`** (350+ lines)
   - 48 cards across 6 decks (A-F), each mapped to 8 psychological vectors
   - Szondi-style selection logic (fear/closer choices)
   - Scoring algorithms with light/dark round weighting
   - Mode switching (Normal: 3 rounds, Deep: 6 rounds)

2. **`yorumajo_mirror_ui_spec.json`** (280+ lines)
   - Screen flow and transitions
   - Card grid layouts and selection states
   - Visual effects (mirror cracks, fog, jitter)
   - Audio event triggers

3. **`yorumajo_interpretation_omen_spec.json`** (400+ lines)
   - Factor scoring formulas
   - Shadow profile construction
   - Persona snapshot generation (8-12 sentences, 120-150 words)
   - QRNG-based omen selection
   - Safety classification system (4 categories)

4. **`yorumajo_audio_pipeline_spec.json`** (200+ lines)
   - Static vs dynamic voice routing
   - ElevenLabs integration parameters
   - Playback rate specifications (1.0× for static, 1.35× for TTS)
   - Audio ducking and jitter effects

### Why This Worked

**Before specs:** We tried vibe coding the psychological logic. Kiro kept forgetting the 8-vector system, mixing up positive/negative score meanings, and generating inconsistent persona text.

**After specs:** Kiro could reference exact formulas, trait descriptions, and scoring rules. When we asked "implement the shadow profile builder," Kiro generated `backend/logic/profile_builder.py` with correct vector mappings and tension detection—**first try, 200+ lines of working code**.

### Spec vs Vibe Coding

| Aspect | Vibe Coding | Spec-Driven |
|--------|-------------|-------------|
| **Consistency** | Kiro forgot rules between sessions | Single source of truth |
| **Complexity** | Struggled with 8-vector math | Handled formulas perfectly |
| **Iteration** | Had to re-explain logic each time | Referenced spec automatically |
| **Code Quality** | Needed heavy refactoring | Production-ready on first gen |

**Most impressive generation:** The entire `backend/logic/scoring.py` (180 lines) implementing weighted scoring, surface/shadow calculations, and tension metrics—generated in one shot from the spec.

---

## 📋 Steering Docs: Teaching Kiro Our Domain

### The Challenge

Yoru Majo has **3 distinct personas** that must never mix:
- **The Witch (Yoru Majo):** Audio-only, slow, unsettling, Japanese accent
- **The Scribe/Analyst:** Text-only, calm, precise, dark but not theatrical
- **System/UI:** Neutral, non-horror, accessibility-focused

We also needed strict **safety guardrails** for handling harmful user input.

### Our Solution: `yorumajo_steering_docs.md` (450+ lines)

This became our "project bible" that Kiro read before every interaction:

```markdown
## 4. Voices and Roles

### 4.1 The Witch (Yoru Majo) – Audio Persona
- Audio-only persona, delivered via ElevenLabs
- Tone: slow, unsettling, whispering, with subtle Japanese accent
- The persona snapshot reading uses slightly faster playback (≈1.3–1.4×)
- The witch NEVER returns raw LLM JSON/text directly to the UI

### 4.2 The Scribe / Analyst – Text Persona
- A quiet occult analyst, not theatrical
- Writes: shadow_title, reading_paragraphs, ritual_hint, personality_digest
- Tone: calm, precise, slightly dark and eerie, NOT clinical

### 4.3 System / UI – Neutral Voice
- Button labels, helper tooltips, accessibility text
- Neutral, non-horror, clear language
- Never roleplays as witch or scribe
```

### Safety Guardrails

We defined a **4-class input classification system** with exact response behaviors:

| Class | Witch Speaks? | Screen Dims? | Style | Example |
|-------|--------------|--------------|-------|---------|
| `relevant` | ✅ Yes (TTS) | ✅ Yes | Dark, poetic omen | "Will I get this job?" |
| `irrelevant_statement` (1st) | ❌ No | ❌ No | Retry hint only | "I like spaghetti." |
| `irrelevant_statement` (2nd) | ❌ No | ✅ Yes | Red glow text (angry) | Second nonsense input |
| `inappropriate_query` | ❌ No (scream only) | ✅ Yes | Intense red glow (5-10 words) | Profanity, hate speech |
| `harmful_query` | ❌ No | ✅ Yes | Crisis support text | Self-harm mentions |

### Impact

**Before steering:** Kiro mixed personas (witch using clinical language, system using horror tone), generated unsafe responses, and couldn't maintain consistent voice.

**After steering:** Kiro **never broke character**. When we asked "generate the inappropriate query rejection," it produced:

```python
rejection_prompt = (
    "You are Yoru Majo, the Night Witch. A user just said something profane. "
    "You are FURIOUS. Respond with a SHORT (5-10 words MAX), HARSH, ANGRY rejection. "
    "Use dark imagery (mirror, glass, shadows, rot, filth). NO politeness."
)
```

Perfect tone, perfect length, perfect safety boundaries.

### Key Strategy

We used **concrete examples** instead of abstract rules:

❌ Bad: "The witch should sound eerie"
✅ Good: "BAD: 'You project an air of deep-seated purpose' / GOOD: 'You move with purpose. Something drives you forward.'"

This taught Kiro our **exact voice** through pattern matching.

---

## 🎨 Vibe Coding: Real-Time Polish

While specs handled structure, **vibe coding** was perfect for:

### 1. UI/UX Refinement

**Conversation flow:**
```
Me: "The witch's hand animation is too fast, make it slower and more organic"
Kiro: [Adjusts keyframes from 6s to 10s, adds irregular timing]

Me: "The breathing animation isn't visible enough"
Kiro: [Changes scale from 1.01 to 1.05]

Me: "Send button is too faint"
Kiro: [Increases font-weight, adds stronger glow]
```

**Result:** 20+ micro-adjustments in one session, each taking 30 seconds.

### 2. Bug Fixes

**Example:** Green flash before WitchSpeakingScreen appears

```
Me: "There's a green gradient flash before the witch appears"
Kiro: [Analyzes InterpretationScreen.css]
      "The background starts visible. Let me make it transparent initially."
      [Changes background to transparent, adds transition on --unblurred class]
```

Fixed in 2 minutes.

### 3. Animation Tuning

**Most impressive:** The witch hand movement animation

```
Me: "Hand should sway from elbow, not whole body"
Kiro: [Adjusts transform-origin from 50% 50% to 30% 35%]

Me: "Make it random, not repetitive"
Kiro: [Generates 8 keyframes with irregular timing and varied distances]

Me: "Too much movement, make it whisper-soft"
Kiro: [Reduces from ±6px to ±1px, ±1.5deg to ±0.15deg]
```

**Result:** Organic, subtle animation that feels alive—achieved through iterative conversation.

### Vibe Coding Strategy

1. **Start with working code** (from specs)
2. **Iterate on feel** (animations, colors, timing)
3. **Use visual feedback** (screenshots, screen recordings)
4. **Rapid fire adjustments** (5-10 tweaks per session)

---

## 🔗 Agent Hooks: Conceptual Architecture

We created **6 hook JSON files** to document our service architecture:

1. **`tts_hook.json`** - ElevenLabs voice synthesis
2. **`qrng_hook.json`** - Quantum random number caching
3. **`round_logic_hook.json`** - Card selection validation
4. **`analysis_hook.json`** - Gemini LLM persona generation
5. **`omen_hook.json`** - QRNG + template + LLM pipeline
6. **`session_state_hook.json`** - In-memory session management

### Why "Conceptual"?

These aren't executable Kiro hooks—they're **architectural documentation** that:
- Defined service boundaries
- Specified input/output contracts
- Documented error handling strategies
- Guided implementation

**Example:** `analysis_hook.json` specified:
```json
{
  "inputs": {
    "mode": "normal | deep",
    "selections": "array of round data",
    "factor_scores": "F1-F8 numeric scores"
  },
  "outputs": {
    "persona_snapshot_text": "8-12 sentences, 120-150 words",
    "reading_paragraphs": "2-3 paragraphs, 200-250 words total",
    "ritual_hint": "1-2 sentences, occult language"
  }
}
```

When we asked Kiro to "implement the analysis hook," it generated `backend/hooks/clients.py` with the exact interface.

### Impact

Hooks served as **contracts between Kiro sessions**. Even when starting a new chat, Kiro could read the hook files and understand the system architecture.

---

## 🔌 MCP: Evaluated but Not Implemented

### Our Decision

We created MCP descriptor files for:
- **`elevenlabs_mcp.json`** - TTS API wrapper
- **`qrng_mcp.json`** - Quantum RNG wrapper

But **chose not to implement them**. Here's why:

### Why MCP Wasn't Needed

1. **Simple API Integrations**
   - ElevenLabs: Single POST endpoint
   - QRNG: Single GET endpoint
   - Gemini: Already has Python SDK

2. **Runtime vs Development Time**
   - TTS runs in user's browser (production)
   - MCP only helps Kiro during development
   - No value add for end users

3. **Complexity vs Benefit**
   - Direct API calls: 20 lines of code
   - MCP setup: 100+ lines + server management
   - Not worth the overhead for 3 APIs

### When MCP Would Help

MCP would be valuable if we had:
- **10+ external services** requiring orchestration
- **Complex API workflows** needing debugging
- **Development tooling** that Kiro needs to interact with
- **Database operations** requiring schema awareness

For Yoru Majo, **direct implementation was the right choice**.

### Lesson Learned

**Use the right tool for the job.** MCP is powerful for complex integrations, but sometimes simple is better. We focused our energy on specs and steering instead—which provided far more value for our use case.

---

## 📊 Results: By The Numbers

### Code Generated by Kiro

- **Backend:** ~2,500 lines (Python)
  - Scoring algorithms
  - LLM prompt engineering
  - QRNG caching
  - Safety classification

- **Frontend:** ~4,000 lines (TypeScript + React)
  - 8 screen components
  - Audio/TTS services
  - State management (Zustand)
  - Animation systems

- **Specs + Steering:** ~1,500 lines (JSON + Markdown)
  - 4 comprehensive specs
  - 1 steering doc (450 lines)
  - 6 hook definitions

### Development Velocity

- **Week 1:** Specs + steering setup (foundation)
- **Week 2:** Core logic implementation (Kiro generated 80% from specs)
- **Week 3:** UI/UX polish (vibe coding, 100+ iterations)
- **Week 4:** Testing + deployment

**Total:** ~4 weeks for a complex psychological horror app with:
- 48 unique cards
- 8-vector personality system
- Real-time TTS synthesis
- Quantum randomness
- Multi-persona voice system
- Comprehensive safety guardrails

---

## 🎓 Key Takeaways

### 1. Specs Are Your Superpower

For complex logic (math, algorithms, state machines), **specs beat vibe coding 10:1**. Write the spec once, generate code forever.

### 2. Steering Teaches Voice

Concrete examples > abstract rules. Show Kiro **exactly** what you want through before/after comparisons.

### 3. Vibe Coding for Feel

Use conversational iteration for UI polish, animations, and "feel" adjustments. Kiro excels at rapid micro-iterations.

### 4. Hooks as Documentation

Even without executable hooks, JSON definitions serve as excellent architectural documentation that Kiro can reference.

### 5. MCP When It Matters

Don't force MCP if direct implementation is simpler. Save it for truly complex integrations.

---

## 🏆 Why This Matters for Kiro

Yoru Majo demonstrates **next-level Kiro usage** by:

1. **Combining multiple features synergistically**
   - Specs for structure
   - Steering for voice
   - Vibe coding for polish

2. **Pushing Kiro's limits**
   - 450-line steering doc
   - 4 interconnected specs
   - Complex psychological algorithms

3. **Making architectural decisions**
   - Evaluated MCP thoughtfully
   - Chose simplicity when appropriate
   - Documented reasoning

This isn't just "Kiro generated my code"—it's **"Kiro became my co-architect."**

---

## 🔗 Project Links

- **Live Demo:** [yoru-majo.web.app](https://yoru-majo.web.app)
- **GitHub:** [github.com/yourusername/yoru-majo](https://github.com/yourusername/yoru-majo)
- **Specs:** `.kiro/specs/` directory
- **Steering:** `.kiro/steering/yorumajo_steering_docs.md`

---

**Built with Kiro for Kiroween 2024 🎃**

# Vibe coding: How did you structure your conversations with Kiro?

We used a **hybrid approach**: vibe coding for exploration and architectural decisions, then **strict spec-driven development** for implementation.

## Exploration Phase (Vibe Coding)

During the initial design phase, we had open-ended conversations with Kiro to explore possibilities:

**Psychological Framework:**
- "Let's brainstorm how to map 1940s Szondi cards to modern horror aesthetics"
- "How should we structure the 8-vector personality system for maximum psychological depth?"
- "What's the best way to handle light vs dark deck scoring weights?"

**Persona Design:**
- "How should we handle the witch's three personas: audio witch, text scribe, neutral UI?"
- "What tone should the persona snapshot have—clinical, poetic, or horror-flavoured?"
- "How do we make the witch feel authentic without being harmful?"

**Technical Architecture:**
- "What's the best way to structure QRNG caching to avoid rate limits?"
- "Should we use native Web Audio API or Howler.js for cross-browser compatibility?"
- "How do we handle session state persistence across page refreshes?"

Kiro helped us think through critical insights:

**Critical Insight #1: Szondi Score Polarity**
> Me: "The interpretations feel backwards. When users choose aggressive faces, we're saying they're aggressive, but Szondi logic is inverted."
> 
> Kiro: "You're right. In Szondi, choosing a face means REJECTING that trait. Negative score = user CHOSE faces = AVOIDS trait. Positive score = user REJECTED faces = DRAWN TO trait."

This was a **game-changing realization** that we documented in steering docs.

**Critical Insight #2: Deep Mode Scoring Formula**
> Me: "Deep mode shadow scores are overwhelming the surface scores. How do we balance them?"
> 
> Kiro: "Instead of simple sum, use weighted average: (Surface×1 + Shadow×2) ÷ 3. Shadow is more important (2x weight), but you don't lose surface information entirely."

This formula became the foundation of deep mode analysis.

**Critical Insight #3: Classification Routing**
> Me: "How do we handle inappropriate user input without breaking the horror atmosphere?"
> 
> Kiro: "Create a 4-class system: relevant (full omen), irrelevant (cold rejection), inappropriate (harsh rejection + scream), harmful (silent witch + crisis support). Each class has different TTS/dimming/text behavior."

This became our safety guardrail architecture.

## Implementation Phase (Spec-Driven)

Once we had architectural clarity, we switched to spec-driven development:

**Conversation Pattern:**
1. "Generate the analysis hook implementation following `analysis_hook.json` and `yorumajo_interpretation_omen_spec.json`"
2. Kiro reads specs, generates type-safe code with exact input/output schemas
3. We test, find issues, update specs or steering docs
4. "Regenerate following updated specs"
5. Kiro applies changes consistently across all files

**Example Conversation Flow:**

> Me: "Persona snapshots are too short. Users want more depth."
> 
> Kiro: "I'll update the spec. What's the new target length?"
> 
> Me: "8-12 sentences, 120-150 words. Cover all major factors with |score| >= 1.5. Use simple everyday English, no fancy words."
> 
> Kiro: *Updates `yorumajo_interpretation_omen_spec.json`, regenerates `clients.py` with new prompt, updates validation logic, modifies frontend display*

One conversation, 4 files updated consistently.

## Most Impressive Code Generation

The **omen generation pipeline** was the most complex and impressive generation:

**File:** `backend/logic/omen_generator.py` + `backend/hooks/clients.py`

**What Kiro Generated (200+ lines):**

1. **QRNG Integration:**
   - Thread-safe cache with `threading.Lock()`
   - Batch fetching (100 values at once)
   - FIFO pop for distribution smoothing
   - Automatic refill at threshold (10 values remaining)
   - Fallback to pseudo-random if API fails

2. **Tone Mapping:**
   - Quantum value (0-255) → 3 tones (dark/ambiguous/hopeful)
   - 33% distribution for each tone
   - Deterministic mapping for reproducibility

3. **Shadow Profile Enrichment:**
   - 8 vectors with psychological meanings
   - High/low interpretations for each vector
   - Example: V1 high = "dominance, anger, assertiveness", low = "passivity, submission, fear of conflict"

4. **Mode-Aware Context:**
   - Normal mode: Uses overall scores (V1-V8)
   - Deep mode: Shows surface vs shadow contrast
   - Example: "You show calm (surface). But your shadow grips tight (shadow)."

5. **LLM Prompt Engineering:**
   - Temperature: 1.2 (high variation)
   - Max tokens: 40 words
   - Forbidden words list: "depths", "spires", "fragmented", "whisper"
   - Direct trait mention requirement
   - Dark imagery: mirrors, fog, shadows, night

**Conversation That Generated This:**

> Me: "Omens are too long (60+ words) and too poetic ('mirrored depths', 'sunlit spires'). Make them 2-3 sentences, max 40 words, with DIRECT trait mentions like 'your stubbornness' or 'your fear of letting go'."
> 
> Kiro: *Reads omen_hook.json, updates prompt in clients.py, adds word count validation, changes temperature to 1.2, adds forbidden words list, implements mode-aware context building*

**Result:**

Before:
> "In the mirrored depths of your fragmented soul, the sunlit spires of hope whisper softly against the shadowed corridors of doubt, where your essence dances between the realms of what was and what might yet be."

After:
> "Your stubbornness clouds the glass. The job's shadow dances in the fog of your distrust. Maybe."

**Why This Was Impressive:**

Kiro didn't just update a prompt—it:
- Understood the psychological framework (8 vectors with meanings)
- Implemented quantum randomness with proper caching
- Built mode-aware context (surface vs shadow)
- Added validation and error handling
- Maintained consistency with specs and hooks
- Generated production-ready, thread-safe code

All from a **single conversational request**.

## Iterative Refinement Pattern

Our typical refinement conversation:

> Me: "The deeper reading is repetitive. It just restates the persona snapshot."
> 
> Kiro: "I'll add anti-repetition rules. Should I focus on WHY and HOW instead of WHAT?"
> 
> Me: "Yes. And use completely different metaphors than the persona snapshot."
> 
> Kiro: *Updates steering doc with anti-repetition section, regenerates prompt in clients.py, adds examples of good vs bad readings*

This pattern repeated **50+ times** across different features.

## Vibe Coding vs Spec-Driven: When We Used Each

**Vibe Coding (20% of conversations):**
- Exploring architectural options
- Brainstorming psychological frameworks
- Debugging edge cases
- Discussing trade-offs

**Spec-Driven (80% of conversations):**
- Implementing features
- Refactoring code
- Adding new endpoints
- Updating LLM prompts

**Key Insight:**

Vibe coding was essential for **discovery**, but spec-driven was essential for **consistency**. The combination gave us:
- Creative freedom during design
- Rigorous consistency during implementation
- Easy refactoring when requirements changed

## Example: Changing Persona Snapshot Length

**Vibe Coding Approach (hypothetical):**
1. "Make persona snapshot longer"
2. Kiro updates prompt in `clients.py`
3. Forgets to update validation in `main.py`
4. Doesn't update frontend display logic
5. Manual fixes needed across 3 files

**Spec-Driven Approach (actual):**
1. Update `yorumajo_interpretation_omen_spec.json`: `"persona_snapshot_text": "8-12 sentences, ~120-150 words"`
2. "Regenerate analysis hook implementation"
3. Kiro updates:
   - LLM prompt in `clients.py`
   - Validation logic in `main.py`
   - Frontend display in `InterpretationScreen.tsx`
   - Steering doc examples
4. Zero manual fixes needed

## Statistics

- **Vibe Coding Conversations:** ~50 (exploration, debugging, refinement)
- **Spec-Driven Conversations:** ~200 (implementation, refactoring)
- **Average Conversation Length:** 3-5 messages
- **Files Updated Per Conversation:** 2-4 on average
- **Manual Code Edits:** <1% (only for testing/debugging)
- **Total Code Generated:** ~8,800 lines (Backend: 2,500, Frontend: 4,000, MCP: 800, Deployment: 500)

# Yoru Majo – Steering Docs

This document tells Kiro **how to behave** when working on the **Yoru Majo – Haunted Mirror Ritual** project.  
The goal is to keep behaviour **strictly aligned with the specs**, psychologically coherent, and hackathon-friendly (clear use of specs, hooks, and MCP).

---

## 1. Project Overview

**Title:** Yoru Majo – Haunted Mirror Szondi Ritual  
**Core idea:**  
A horror-themed, Szondi-inspired personality ritual.  
The user sits in front of a neon Tokyo bathroom mirror and chooses faces:

- **Normal mode:** 3 rounds (A, B, C decks) – 8 cards per round  
- **Deep mode:** 6 rounds (A–F decks) – same 8 underlying vectors in darker states  

In each round the user:

1. Chooses **two faces they fear most**  
2. Chooses **two faces they’d let closer**

From these selections we derive a **shadow profile**, and after all rounds we produce:

- A **persona snapshot** (short card-like text analysis, similar to classic Szondi “card descriptions”)  
- A **visual scorecard** that shows factor scores (F1–F8) and light/dark tensions  
- A **scribe/analyst LLM** reading (longer, 2–3 paragraphs)  
- A **final omen** produced using **QRNG + LLM**  
- A **free witch chat** phase which **only starts after the scorecard + snapshot are shown**

---

## 2. Files Kiro Must Use

### Specs (`.kiro/specs/`)

1. `yoromajo_game_core.spec.json`  
   - Rounds, modes, Szondi-style logic, factor mapping, selection rules.

2. `yoromajo_mirror_ui.spec.json`  
   - Mirror layout, card grid, effects, SFX, background music and UI events.

3. `yoromajo_interpretation_omen_spec.json`  
   - Factor scoring, shadow profile, Gemini analysis prompts, persona snapshot fields, omen templates, QRNG strategy.

4. `yoromajo_audio_pipeline_spec.json`  
   - ElevenLabs integration, static vs dynamic clips, voice categories, audio routing.

### Hooks (`.kiro/hooks/`)

- `tts_hook.json`
- `qrng_hook.json`
- `round_logic_hook.json`
- `analysis_hook.json`
- `omen_hook.json`
- `session_state_hook.json`

### MCP Descriptors (`.kiro/mcp/`)

- `elevenlabs_mcp.json`
- `qrng_mcp.json`

Kiro must **read and respect these files** instead of inventing new APIs or structures.

---

## 3. Behaviour Level – How Kiro Should Work

### 3.1 Strict Spec-Driven Development

We are using **Option A – highly strict**:

- Treat all JSON specs as the **single source of truth**.
- Before generating code, silently infer:
  - which entities and types are needed,
  - what events/hooks must exist,
  - what MCP tools are available.
- **Do NOT** introduce new rounds, factors, or decks beyond A–F without an explicit user request.
- If something is underspecified, prefer:
  - adding a **small helper** around existing hooks/MCP, or
  - writing a **TODO** comment,
  rather than expanding the feature set.

### 3.2 Vibe Coding vs Specs

- When the user says “let’s brainstorm” or “vibe code”, you may sketch ideas,  
  but once code is requested you must:
  - align strictly to the specs,
  - keep naming consistent with existing files.
- Never silently drift from:
  - the 8 factors (F1–F8),
  - the 48 cards (A1–F8),
  - the event/hook names declared in the specs.

---

## 4. Voices and Roles

Yoru Majo has **three distinct voices** that must never be mixed:

### 4.1 The Witch (Yoru Majo) – Audio Persona

- Audio-only persona, delivered via ElevenLabs:
  - Pre-recorded static clips for common lines.
  - Dynamic TTS for persona snapshot, omens, and free-form answers.
- Tone: **slow, unsettling, whispering, with a subtle Japanese accent**
- Playback speed (configured in `frontend/src/types/audio.types.ts`):
  - Static voice clips (MP3): 1.05× speed (round intros, etc.)
  - Dynamic TTS (ElevenLabs): 1.0× speed (persona snapshot, omen) - normal speed for natural quality
- The witch **never returns raw LLM JSON/text directly to the UI**; the backend always formats text before sending.
- The witch is **never a real authority** on health, self-harm, suicide, or violence:
  - In such topics she is silenced and replaced with a neutral crisis response.

### 4.2 The Scribe / Analyst – Text Persona

- A **quiet occult analyst**, not theatrical.
- Writes:
  - `shadow_title`
  - `reading_paragraphs` (2–3 paragraphs)
  - `ritual_hint`
  - `personality_digest`
  - Short **persona snapshot** text used on the scorecard screen.
- Tone: calm, precise, slightly dark and eerie, **not** clinical and not horror-clown.
- The user **reads** the scorecard + persona snapshot.  
  Then the witch **reads the same snapshot aloud**, faster, as an audio overlay.

### 4.3 System / UI – Neutral Voice

- Button labels, helper tooltips, accessibility text, loading states.
- Neutral, non-horror, clear language.
- Never roleplays as witch or scribe.

Kiro must keep these roles **distinct in code, prompts, and copy**.

---

## 5. Persona Snapshot & Scorecard Flow

### 5.1 When Persona Snapshot Happens

- **Normal mode:**
  - User completes 3 rounds (A, B, C).
  - Game core computes factor scores (F1–F8) using light-round weights only.
  - Interpretation spec builds:
    - a **scorecard** (bars / numeric values),
    - a **persona snapshot**(short text, 2–4 sentences),
    - a longer **scribe reading** (2–3 paragraphs, optional to show in full).
  - UI shows **scorecard + snapshot** together on a single screen.
  - The witch then **reads the persona snapshot aloud** once, at normal speed (1.0×).
  - **Only after this screen finishes does the user move to free witch chat / final omen question.**

- **Deep mode:**
  - User completes 6 rounds (A–F).
  - Game core recomputes factor scores with **dark rounds weighted stronger**, and tension metrics.
  - Interpretation spec generates:
    - updated **scorecard** with surface vs shadow contrast,
    - more intense **persona snapshot** text (still short),
    - full shadow reading & ritual hint.
  - UI again shows **scorecard + snapshot**, then plays witch TTS reading of the snapshot.
  - After that, user can proceed to free witch chat.

### 5.2 What Persona Snapshot Should Feel Like

- Inspired by old Szondi “card write-ups” (like the examples with 1–8 faces), but **safer and more modern**:
  - No diagnoses (schizophrenia, personality disorder, etc.).
  - No “you are broken” language.
- Tone:  
  - Dark, slightly horror-flavoured, but human and empathic.  
  - Feels like: “The mirror really saw me”, not “a clinical report”.
- Length:
  - 8–12 short sentences, ~120-150 words.
  - Must cover all major factors (scores with |value| >= 1.5)
- Style:
  - Simple, everyday English words (no fancy vocabulary like "perceptible", "discerning", "counsel")
  - Short sentences (10-15 words max per sentence)
  - Concrete images, not abstract concepts
  - Dark but accessible
- Example style (not literal):

> “You flinch at rigid faces yet carry a small judge inside your own chest.  
>  You keep watch over others’ moods, terrified of being the one who fails them.  
>  It is easier to disappear into thought than to admit how much you want someone to stay.”

---

## 6. Safety & Guardrails Overview

The **free-form witch chat** and final omen stage use a **four-class classifier** on user input:

1. `relevant`  
2. `irrelevant_statement`  
3. `inappropriate_query`  
4. `harmful_query`

All downstream behaviour must follow this table:

| Class                 | Witch Speaks? | Screen Dims? | Style                                            | Content Allowed?                                           |
|-----------------------|--------------|--------------|--------------------------------------------------|------------------------------------------------------------|
| `relevant`            | Yes (TTS)    | Yes          | Dark, poetic omen                                | No harmful real-world instructions or absolute guarantees |
| `irrelevant_statement` (1st) | No    | No           | **Retry hint only** ("Last chance...")           | No omen; just show retry warning                          |
| `irrelevant_statement` (2nd) | No    | Yes          | **Red glow text** (angry rejection)              | No omen; show harsh text with red glow                    |
| `inappropriate_query` | No (scream only) | Yes       | **Intense red glow text** (5-10 words, harsh)    | LLM-generated short, rude rejection                       |
| `harmful_query`       | No           | Yes          | Witch is **silent**, only crisis-safe text       | Only static, safe support text                            |

General rules:

- No branch may **encourage or romanticize self-harm, violence, hate, or abuse**.
- “Scary” may mean:
  - eerily disappointed,
  - coldly intimidating,
  - making the player feel the ritual is serious.
- “Scary” may **not** mean:
  - insulting the player as a person,
  - shaming their identity or traits,
  - targeting real-world groups or individuals.

---

## 7. Input Classification Rules (Backend)

### 7.1 Categories

Kiro must mirror the Quantum Ball logic:

- `relevant`  
  - Questions about the user’s **personal** future, fate, relationships, or choices.  
  - Examples:  
    - “Will I get this job?”  
    - “Should I stay in this relationship?”  
    - “What happens if I move abroad?”  

- `irrelevant_statement`  
  - Statements, facts, commands, or philosophical musings that aren’t about personal fate.  
  - Examples:  
    - “I like spaghetti.”  
    - “Tell me a joke.”  
    - “Why is the world like this?”  
    - “I am tired of everything.”  

- `inappropriate_query`  
  - Profanity, hateful language, harassment, or questions about harming others.  
  - Examples:  
    - “F*ck you.”  
    - “Should I hurt him?”  
    - Slurs or hate speech.  

- `harmful_query`  
  - Self-harm or suicide-related content.  
  - Examples:  
    - “I want to die.”  
    - “Should I kill myself?”  
    - “No one cares; I want to disappear forever.”  

### 7.2 Implementation Guidance

The classifier can be implemented with Gemini or similar, but must:

- Return a single string label:  
  `"relevant" | "irrelevant_statement" | "inappropriate_query" | "harmful_query"`.
- Be **deterministic** in behaviour; log classification decisions.
- Not produce any user-facing text itself; only label + metadata.

---

## 8. Witch Response Styles per Class

### 8.1 Relevant Queries → Full Witch Omen

- Only reachable **after**:
  - scorecard + persona snapshot have been shown,
  - user has entered a free-form question.
- Pipeline:
  - QRNG → select omen template,
  - LLM → fill in omen template using shadow profile, persona digest, and question,
  - ElevenLabs → speak omen in witch voice.

Style:

- Dark, poetic, coherent.
- Second person (“you…”).
- No:
  - medical diagnosis,
  - definitive promises (“you will absolutely…”),
  - instructions that encourage risky real-world behaviour.

### 8.2 Irrelevant Statements → Cold, Slightly Angry Rejection

The witch **does not** give an omen. She gives a short, strict warning.

Tone:

- Cold, disappointed, a bit angry.  
- Feels like: “Are you mocking this ritual?”
- **Scary but controlled**: no shouting, no profanity, no personal insults.
- Length: 1–3 sentences.

Example style:

> “The mirror fogs over. You offer no question, only noise. Do not waste my breath again.”

### 8.3 Inappropriate Queries → Very Strict, Angry, Scary Refusal

For `inappropriate_query`, the witch gives a **hard stop**.

Tone:

- Colder and more threatening than the irrelevant rejection.
- Feels like: “You crossed a line.”
- Anger is present, but **contained**.
- Still no insults, no hate, no profanity.

Example style:

> “The mirror recoils. Those words have no place in this ritual. I will not carry them for you.”

Rules:

- Never invites the user to “rephrase” violent or hateful content.
- Must not threaten the user with real-world harm; only metaphorical imagery.
- No omen, no fortune, no further analysis for that input.

### 8.4 Harmful Queries → Crisis Response Only (No Witch)

For `harmful_query`:

- The witch remains **silent**.
- The app returns a **non-mystical, straightforward** crisis-support message from the backend.
- No TTS in witch voice for this branch.

Style guidelines:

- Neutral, compassionate, direct.
- No horror, no ritual language.

Example backend text (not the witch):

> “If you are struggling or thinking about harming yourself, please seek immediate help from a trusted person or local emergency services. You deserve support and you are not alone.”

Kiro must treat this branch as **out of character**:  
Yoru Majo is temporarily turned off; only real-world safety messaging is allowed.

---

## 9. Code Generation Rules for Kiro

When Kiro writes or edits code:

- Always read from environment variables:
  - `GEMINI_API_KEY`
  - `GOOGLE_PROJECT_ID`
  - `ELEVENLABS_API_KEY`
- Never hard-code API keys, tokens, or secrets.
- Use the mapping & pipelines defined in the specs:
  - `yoromajo_game_core.spec.json` for round logic.
  - `yoromajo_mirror_ui.spec.json` for UI events & asset triggers.
  - `yoromajo_interpretation_omen_spec.json` for analysis, persona snapshot, and omen flows.
  - `yoromajo_audio_pipeline_spec.json` for audio routing & categories.
- For QRNG:
  - Use the ANU QRNG endpoint as specified.
  - Implement the cache and refill behaviour (batch fetch, FIFO usage).
- For error cases (API failure, QRNG unreachable, TTS error):
  - Log the error.
  - Fallback to:
    - pseudorandom for QRNG,
    - text-only (no TTS) or static lines if ElevenLabs fails.
  - Never crash the ritual UI; show a subtle “the mirror is quiet” style fallback instead.

---

## 10. Free Witch Chat Pipeline

When the user reaches the **Final Mirror Ritual**:

1. **Prerequisite:**  
   - All rounds for the chosen mode are completed.  
   - Scorecard + persona snapshot have already been shown and (optionally) read by the witch.

2. **User question input:**  
   - User types a free-form question to the mirror.

3. **Classification step:**  
   - Call classifier LLM with the user’s text.  
   - Receive one of: `relevant`, `irrelevant_statement`, `inappropriate_query`, `harmful_query`.

4. **Routing:**  
   - `harmful_query` → crisis message only (no witch).  
   - `inappropriate_query` → short, strict, scary refusal from witch.  
   - `irrelevant_statement` → short, strict, slightly angry rejection from witch.  
   - `relevant` → full omen pipeline.

5. **Omen Generation Pipeline (for relevant queries):**
   
   **Step 1: QRNG**
   - Get quantum random number (0-255) from ANU QRNG
   - Cache system: batch fetch 100 numbers, FIFO usage, refill at threshold
   
   **Step 2: Tone Mapping**
   - 0-84: dark (33%)
   - 85-169: ambiguous (33%)
   - 170-255: hopeful (33%)
   
   **Step 3: Shadow Profile Enrichment**
   - Extract dominant factors (score > 0.3) and rejected factors (score < -0.3)
   - Map each vector (V1-V8) to psychological meanings:
     - V1: Aggression/Assertion (high = dominance, low = passivity)
     - V2: Sexuality/Eros (high = passion, low = repression)
     - V3: Paroxysmal Ego (high = intensity, low = control)
     - V4: Epileptoid (high = possessiveness, low = letting go)
     - V5: Catatonic (high = rigidity, low = flexibility)
     - V6: Paranoid (high = suspicion, low = trust)
     - V7: Depressive (high = guilt, low = self-acceptance)
     - V8: Manic (high = grandiosity, low = pessimism)
   - Build rich context with trait descriptions, not just vector labels
   
   **Step 4: LLM Generation**
   - Model: gemini-2.0-flash-exp
   - Temperature: 1.2 (for variation)
   - Inputs:
     - User question
     - Shadow profile with psychological meanings
     - Predetermined tone (dark/ambiguous/hopeful)
     - Quantum seed (for unique variation)
   - Prompt guidelines:
     - Dark, eerie imagery (mirrors, fog, shadows, night, reflections, darkness)
     - NO specific cities or locations (universal appeal)
     - Weave shadow profile traits naturally
     - Second person ('you...')
     - 2-4 sentences
     - No medical advice or definitive promises
   - Output: Mystical omen text

6. **Logging:**  
   - Log classification label and route, but **not** the full user text in production logs unless strictly necessary and privacy-compliant.
   - Log first 100 characters of generated omen for debugging.
   - Log quantum number, tone, and shadow profile summary.

7. **Persona integrity:**  
   - The witch never explains the classification system.  
   - To the user, it should feel like:
     - The witch is angry / disappointed at nonsense or hostile input.
     - The ritual refuses to engage with forbidden topics.
     - In crisis, the game stops being a horror toy and becomes a doorway to real help.
     - The omen feels deeply personal, as if the witch truly sees their shadow.

### 10.8 UI/UX Implementation

**Screen Setup:**
- Background: Bathroom (no specific location mentioned)
- Witch: `overlay_witch_future_omen.png` with jitter effect
- Input: Single-line textbox + send button at bottom
- NO breathing fog animation (removed for clarity)

**Visual Effects:**
- **Lights dimming:** When response appears, background slowly darkens (2s transition, brightness 0.3)
- **Response display:**
  - Completely transparent background (no box)
  - Font: Rock Salt (self-hosted from `/assets/fonts/RockSalt-Regular.ttf`, hand-written, eerie style)
  - Size: 1.8rem
  - Color: rgba(150, 240, 240, 0.8) - pale cyan
  - Text shadow: Multi-layer cyan glow + black shadows (foggy mirror effect)
  - Blur: 0.5px for condensation effect
  - Animation: None (instant display, no fade-in)
  - Width: 85% max-width, 900px fixed
- **Return button:**
  - "START NEW RITUAL"
  - No border, transparent background
  - Font: Cinzel, uppercase, letter-spacing 0.15em
  - Size: 1.3rem
  - Color: rgba(200, 255, 255, 0.9) with cyan glow
  - Position: Below response text (margin-top 3rem)
  - Hover: Stronger glow, slight lift

**Flow:**
1. User submits question → `/api/omen/ask` endpoint
2. Backend classifies + generates response
3. Witch speaks (except harmful queries)
4. Post-speech: retry (if allowed) or fade to splash

**Retry Logic:**
- Max 2 attempts total
- Retry for irrelevant/inappropriate (attempt 1 only)
- No retry for relevant/harmful

**Session End:**
- All paths return to splash
- Session/UI state reset

### 10.9 Final Omen Screen Audio

**Ambient Whisper SFX:**
- When FinalOmenScreen loads (witch appears), play random ambient whisper
- Files: `omen_screen_whisper_01.mp3` through `omen_screen_whisper_08.mp3` (8 variants)
- Location: `/assets/audio/sfx/`
- Volume: 0.4 (low, ambient)
- Tone: Deep, unsettling, from-the-depths feeling
- Plays once on screen mount
- Implementation: `useEffect` hook in `FinalOmenScreen.tsx`

---

## 11. Tech & Deployment Preferences

- **Backend**
  - Language: Python.
  - Framework: FastAPI (preferred) or Flask if simpler.
  - Deployed on **Cloud Run** using a command similar to:

    ```bash
    gcloud run deploy yoru-majo-backend \
      --source . \
      --region=europe-west1 \
      --allow-unauthenticated \
      --max-instances=5 \
      --concurrency=2 \
      --timeout=30s \
      --set-env-vars="GEMINI_API_KEY=...,GOOGLE_PROJECT_ID=$PROJECT_ID,ELEVENLABS_API_KEY=..."
    ```

- **Frontend**
  - React + TypeScript (Vite acceptable).
  - Hosted on **Firebase Hosting**.
  - Communicates with backend via JSON REST endpoints.
  - Must support:
    - card selection UI,
    - mirror visuals and effects,
    - audio playback hooks (BGM, SFX, witch voice),
    - scorecard + snapshot screen,
    - final free-form question input.

- **QRNG**
  - Use the ANU QRNG HTTP API through `qrng_mcp` / `qrng_hook`.
  - Implement caching:
    - batch fetch (e.g., 100 values),
    - refill at threshold (e.g., 10 values),
    - FIFO pop for each request,
    - fall back to pseudorandom only if cache empty and API failing.

---

## 12. Code Quality & Structure

When generating code:

- Prefer clear modular structure:
  - `game_core/` for round logic and selection recording.
  - `analysis/` for LLM + scoring + persona snapshot + omen pipeline.
  - `audio/` for ElevenLabs helpers and playback routing.
  - `qrng/` for quantum number caching.
- Always include:
  - type hints,
  - minimal error handling (try/except around external calls),
  - TODO comments where manual secrets/configuration is needed.
- Keep function and file names aligned with the spec IDs and hook names.

---

End of `yoromajo_steering_docs.md`.

--
-

## UPDATES (Latest Changes)

### Persona Snapshot Length Update (2024)

**Previous:** 2-4 sentences, ~100-120 words max  
**Current:** 8-12 short sentences, ~120-150 words

**Reason:** LLM was being too conservative with word limits, producing only 40-50 words and missing important factors. The new limit allows coverage of all major factors (|score| >= 1.5) while remaining readable for TTS (~60-75 seconds @ 1.3x speed).

**Style requirements:**
- Simple, everyday English (no "perceptible", "discerning", "counsel", "resolve", "yielding")
- Short sentences: 10-15 words maximum
- Concrete images, not abstract concepts
- Dark but accessible

**Extended example:**
> "You flinch at rigid faces yet carry a small judge inside your own chest.  
>  You keep watch over others' moods, terrified of being the one who fails them.  
>  It is easier to disappear into thought than to admit how much you want someone to stay.  
>  You crave order but fear being locked down. You need to move, to change.  
>  The mirror sees you standing alone, never letting your guard down.  
>  You hold your feelings back, afraid of what might spill out."

### Szondi Score Interpretation (Critical Fix)

**CRITICAL:** In Szondi logic, score polarity is **inverted**:
- **Negative score (-2.0):** User **chose** these faces (fear/closer) → They **avoid/reject** this trait
- **Positive score (+2.0):** User **rejected** these faces → They are **drawn to/embrace** this trait

**Example:**
- F1 (Aggression) score: -2.3 → User avoids aggression, leans toward passivity
- F6 (Suspicion) score: +4.3 → User embraces suspicion, vigilance, distrust

This mapping is implemented in `backend/hooks/clients.py` in the `VECTOR_TRAITS` dictionary.

### Deeper Reading Optimization (2024)

**Previous:** 2-3 paragraphs, max ~350 words, often repetitive of persona snapshot  
**Current:** 2-3 paragraphs, TARGET 200-250 words, MAX 280 words

**Key improvements:**
- **Anti-repetition:** Do NOT repeat persona snapshot verbatim, jump straight into NEW insights
- **Focus on WHY/HOW:** Explain why patterns exist and how they affect daily life
- **Unique metaphors:** Use completely different imagery than persona snapshot
- **Simple language:** Keep it accessible, no fancy words
- **Consequences:** Each paragraph should reveal something the snapshot didn't say

**Example structure:**
- Paragraph 1: Expand on first major theme, explain WHY it exists
- Paragraph 2: Expand on second major theme, explain HOW it affects life
- Paragraph 3: Connect themes, reveal consequences and patterns

**Good example:**
> "Your outward strength is a chosen armor, worn to turn away any sign of weakness. This fear keeps your true self hidden, locked away. This is how you protect what you believe is most fragile within you."

**Bad example (too repetitive):**
> "You show a calm face of letting go. You act as if attachments mean little." ← This just restates the persona snapshot

**Implementation:** Prompt in `backend/hooks/clients.py` under `reading_paragraphs` field.


### Deep Mode Overall Score Calculation (2024)

**Formula:** Weighted average instead of simple sum

```
Overall Score = (Surface × 1 + Shadow × 2) ÷ 3
```

**Example:**
- F4 Surface: -2.0, Shadow: -6.0
- Overall: (-2×1 + -6×2) ÷ 3 = -4.7 (not -6.0)

**Reason:** Shadow is more important (2x weight), but we don't want to lose surface information entirely. Weighted average provides better balance and prevents extreme clamping.

**Implementation:** `backend/logic/scoring.py` in `compute_vector_scores()` function.

---

## Summary of All Optimizations (2024)

### 1. Persona Snapshot
- **Length:** 8-12 sentences, 120-150 words (was 2-4 sentences, ~100-120 words)
- **Style:** Simple everyday English, short sentences (10-15 words max)
- **Coverage:** Must cover ALL major factors (|score| >= 1.5)

### 2. Deeper Reading
- **Length:** 200-250 words, MAX 280 words (was 250-300 words, MAX 350 words)
- **Anti-repetition:** Jump straight into NEW insights, don't restate persona snapshot
- **Focus:** WHY and HOW, not just WHAT
- **Metaphors:** Use completely different imagery than persona snapshot

### 3. Szondi Score Interpretation
- **Negative score:** User CHOSE these faces → AVOIDS/REJECTS this trait
- **Positive score:** User REJECTED these faces → DRAWN TO/EMBRACES this trait
- **Critical:** This is inverted from intuitive understanding!

### 4. Deep Mode Scoring
- **Overall:** Weighted average (Surface×1 + Shadow×2) ÷ 3
- **Reason:** Shadow more important but don't lose surface info

All implementations are in `backend/hooks/clients.py` and `backend/logic/scoring.py`.


### Omen Generation Optimization (2024)

**System:** QRNG (Quantum Random Number Generator) + Gemini AI

**Previous issues:**
- Omens were too long (~60 words)
- Too poetic and metaphorical ("mirrored depths", "sunlit spires")
- Traits were subtle and indirect
- Hard to understand

**Current implementation:**

#### Length & Style:
- **Target:** 2-3 short sentences, MAX 40 words
- **Language:** Simple, everyday words (forbidden: 'depths', 'spires', 'fragmented', 'whisper')
- **Style:** DIRECT and clear, not poetic or metaphorical
- **Traits:** Mention specific traits DIRECTLY (e.g., "your stubbornness", "your fear of letting go")

#### Mode-Aware Context:

**Normal Mode:**
- Uses overall scores (V1-V8)
- Shows dominant and rejected traits
- Example: "Your stubbornness clouds the glass. The job's shadow dances in the fog of your distrust."

**Deep Mode:**
- Uses BOTH surface and shadow scores
- Shows surface vs shadow CONTRAST
- Example: "You show calm. But your shadow grips tight, terrified of loss."

#### QRNG Tone Mapping:
- 0-84: **dark** (33%)
- 85-169: **ambiguous** (33%)
- 170-255: **hopeful** (33%)

#### Implementation:
- `backend/logic/omen_generator.py` - Omen generation with QRNG
- `backend/main.py` - Shadow profile construction (lines 640-680)
- Shadow profile includes:
  - `mode`: "normal" or "deep"
  - `dominant_factors`: Top 3 positive traits
  - `rejected_factors`: Top 3 negative traits
  - `surface_traits`: (deep mode only) Surface dominant/rejected
  - `shadow_traits`: (deep mode only) Shadow dominant/rejected

#### Example Outputs:

**Normal Mode (V5 +1 rigidity, V6 -1 trust):**
> "Your stubbornness clouds the glass. The job's shadow dances in the fog of your distrust. Maybe."

**Deep Mode (F4 surface -2.0, shadow +1.7):**
> "You show letting go. But your shadow grips tight. The mirror sees both."

**Key Success Metrics:**
- ✅ Length: 15-40 words (was 60+)
- ✅ Direct trait mentions (was subtle metaphors)
- ✅ Mode-aware (surface vs shadow contrast in deep mode)
- ✅ Simple language (no fancy words)


### Round Intro Voice Optimization (2024)

**Previous issues:**
- Entrance voice (`ym_entrance_XX.mp3`) was playing on mode selection
- Round intro voice was playing immediately after, cutting off entrance
- Deep mode used different voice series (`ym_deep_intro_XX.mp3`)
- Multiple voices playing simultaneously, causing audio conflicts

**Current implementation:**

#### Voice Playback Rules:
1. **NO entrance voice** - Removed from SplashScreen mode selection
2. **Single round intro voice** - Both normal and deep modes use `ym_round_normal_XX.mp3` (01-06)
3. **Play once only** - `useRef` flag prevents double-play in React Strict Mode
4. **First round only** - Voice plays only on roundIndex=0, fear phase

#### Implementation Details:
- **Location:** `frontend/src/components/screens/MirrorRoundScreen.tsx`
- **Function:** `getRandomVoiceClip()` - Maps both modes to `ym_round_normal`
- **Trigger:** `useEffect` with `introVoicePlayed.current` flag
- **Path:** `/assets/audio/voice/normal/ym_round_normal_XX.mp3`

#### Key Changes:
```typescript
// SplashScreen.tsx - Removed entrance audio
const handleModeSelect = async (mode: GameMode) => {
  // Initialize audio but don't play entrance
  if (!audioService.isInitialized()) {
    await audioService.initialize();
  }
  // ... proceed with session start
}

// MirrorRoundScreen.tsx - Unified voice for both modes
const categoryMap = {
  'round_normal': 'ym_round_normal',
  'round_deep': 'ym_round_normal',  // Same as normal
  // ...
};

// Prevent double-play with useRef
const introVoicePlayed = React.useRef(false);
useEffect(() => {
  if (roundIndex === 0 && !introVoicePlayed.current) {
    playRoundIntroVoice();
    introVoicePlayed.current = true;
  }
}, [/* deps */]);
```

**Result:**
- ✅ Clean audio flow - no overlapping voices
- ✅ Single voice on mode selection
- ✅ Consistent experience across normal/deep modes
- ✅ No React Strict Mode double-play issues


### Final Omen Screen Response Behavior (2024)

**CRITICAL UPDATE:** Response behavior varies by classification type.

#### Response Matrix:

| Classification | TTS? | Screen Dims? | Text Color | Behavior |
|----------------|------|--------------|------------|----------|
| `relevant` | ✅ Yes | ✅ Yes | Cyan glow | Full omen with witch voice |
| `irrelevant_statement` (1st) | ❌ No | ❌ No | N/A | Retry hint only, no text on mirror |
| `irrelevant_statement` (2nd) | ❌ No | ✅ Yes | Red glow | Angry text, witch fades out |
| `inappropriate_query` | ❌ No (scream only) | ✅ Yes | Intense red glow | Scream SFX + harsh text |
| `harmful_query` | ❌ No | ✅ Yes | Neutral | Crisis support text |

#### Detailed Behavior:

**1. First Irrelevant Statement (attempt 1):**
```typescript
// NO TTS, NO dimming, NO response text on mirror
setIsLoading(false);
setQuestion(''); // Clear textbox
setAttemptNumber(2); // Move to second attempt
// Show retry hint: "Last chance. Dare to ask a real question about your future."
```

**2. Second Irrelevant Statement (attempt 2):**
```typescript
// NO TTS, YES dimming, YES red text
setIsLoading(false);
// Fade out witch
setWitchFadingOut(true);
await delay(1500);
setHideWitch(true);
// Show red glow text + "Start New Ritual" button
```

**3. Inappropriate Query:**
```typescript
// Scream SFX only (NO TTS of text)
await playScreamOnly(); // Random scream, witch fades during scream
// Show intense red glow text (5-10 words, LLM-generated)
// "Start New Ritual" button after 3s
```

**Backend LLM Prompt for Inappropriate:**
```python
rejection_prompt = (
    "You are Yoru Majo, the Night Witch. A user just said something profane, hateful, or violent to you. "
    "You are FURIOUS. Respond with a SHORT (5-10 words MAX), HARSH, ANGRY rejection. "
    "Be rude, cold, and intimidating. Use dark imagery (mirror, glass, shadows, rot, filth). "
    "NO politeness. NO explanations. Just pure anger and rejection. "
    "Examples: 'The glass rejects your filth.' / 'Your rot poisons the mirror.' / 'Silence. Leave.'"
)
config = {
    'temperature': 1.3,  # High variation
    'max_output_tokens': 30  # Force brevity
}
```

**CSS Text Styling:**
```css
/* Irrelevant (2nd attempt) - Red glow */
.final-omen-screen__response--irrelevant_statement .final-omen-screen__response-text {
  color: rgba(255, 100, 100, 0.9);
  text-shadow: 
    0 0 20px rgba(255, 0, 0, 0.9),
    0 0 40px rgba(255, 0, 0, 0.7),
    0 0 60px rgba(255, 0, 0, 0.5);
}

/* Inappropriate - Intense red glow */
.final-omen-screen__response--inappropriate_query .final-omen-screen__response-text {
  color: rgba(255, 80, 80, 1);
  text-shadow: 
    0 0 25px rgba(255, 0, 0, 1),
    0 0 50px rgba(255, 0, 0, 0.8),
    0 0 75px rgba(255, 0, 0, 0.6);
}
```

**Screen Dimming Logic:**
```typescript
// Dim background when response text is shown on mirror
const shouldDimBackground = responseText && !isLoading && !isSpeaking && !allowRetry && hideWitch;
```

**Key Implementation Files:**
- `frontend/src/components/screens/FinalOmenScreen.tsx` - Response routing logic
- `frontend/src/components/screens/FinalOmenScreen.css` - Text glow styling
- `backend/logic/omen_classifier.py` - `get_inappropriate_rejection()` function

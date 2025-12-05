---
title: "Stitching Together the Impossible: Building a Haunted Mirror with 1940s Psychology, Quantum Physics, and AI"
published: false
description: "How we combined Szondi Test (1947), Google Gemini, ANU QRNG, and ElevenLabs into a psychological horror ritual—and what we learned about spec-driven development with Kiro IDE"
tags: kiro, ai, webdev, hackathon
cover_image: https://dev-to-uploads.s3.amazonaws.com/uploads/articles/[your-cover-image].png
canonical_url: null
---

# Stitching Together the Impossible: Building a Haunted Mirror with 1940s Psychology, Quantum Physics, and AI

> **TL;DR:** We built Yoru Majo, a psychological horror ritual that combines 1940s Szondi Test, Google Gemini AI, quantum randomness, and voice synthesis into a haunted mirror experience. This is the story of how we stitched together incompatible technologies—and how Kiro IDE became our co-architect.

{% youtube ITtiOgtYWaU %}

---

## The Frankenstein Question

What if we could merge the psychological depth of 1940s personality testing with the power of 2025 AI? What if quantum physics could determine your fortune, and a Japanese horror witch could speak your shadow profile aloud?

This wasn't just a "what if"—it was our **Frankenstein challenge** for Kiroween 2025.

The goal: **Stitch together seemingly incompatible technologies into something unexpectedly alive.**

---

## The Impossible Stack

### 🧪 1940s Psychology + 2025 AI

**The Stitch:**
- **Szondi Test (1947):** A psychological assessment where you choose faces you fear vs. faces you'd let closer
- **Google Gemini Flash 2.5:** Modern LLM that analyzes your selections
- **Result:** 80-year-old psychological theory powered by cutting-edge AI

**Why It Works:**

Szondi's 8 vectors (aggression, passion, intensity, possessiveness, rigidity, suspicion, guilt, grandiosity) map perfectly to modern personality analysis. The AI doesn't replace the psychology—it amplifies it.

```python
# The psychological framework (1947)
vectors = {
    "V1": "Aggression vs Passivity",
    "V2": "Passion vs Repression",
    "V3": "Intensity vs Control",
    # ... 5 more vectors
}

# The modern analysis (2025)
persona_snapshot = await gemini.generate(
    selections=user_card_choices,
    factor_scores=computed_scores,
    prompt="Generate dark persona snapshot..."
)
```

### ⚛️ Quantum Physics + Horror Storytelling

**The Stitch:**
- **ANU QRNG:** True quantum random numbers (0-255) from Australian National University
- **User Selections:** Build psychological shadow profile
- **Gemini LLM:** Weaves quantum seed + shadow profile into narrative
- **Result:** Scientifically unpredictable, psychologically grounded fortunes

**The Frankenstein Moment:**

```python
# Step 1: Get quantum randomness
qrng_value = await qrng_client.get_values(1)  # 0-255

# Step 2: Map to emotional tone
tone = (
    "dark" if qrng_value < 85 
    else "ambiguous" if qrng_value < 170 
    else "hopeful"
)

# Step 3: Extract shadow profile
dominant_factors = [f for f, score in scores.items() if score > 1.5]
rejected_factors = [f for f, score in scores.items() if score < -1.5]

# Step 4: LLM stitches it together
omen = await gemini.generate(
    shadow_profile=shadow_profile,
    tone=tone,  # Predetermined by quantum physics
    quantum_seed=qrng_value,
    user_question="Will I get this job?"
)
```

**This is pure Frankenstein:** Quantum physics chooses the emotional tone, psychology provides the substance, AI crafts the narrative.

### 🎙️ Real-time TTS + Static Voice Files

**The Stitch:**
- **ElevenLabs v3 API:** Dynamic text-to-speech for personalized readings
- **Pre-generated MP3s:** Instant playback for common witch lines
- **Result:** Hybrid audio system (fast + high quality)

**Why Both?**

```typescript
// Static files: Instant, no API latency
const roundIntro = new Howl({
  src: ['/assets/audio/voice/ym_round_normal_01.mp3'],
  rate: 1.05  // Slightly faster
});

// Dynamic TTS: Personalized, reads YOUR unique persona
const personaSnapshot = await elevenLabs.generate({
  text: "You flinch at rigid faces yet carry a small judge inside your own chest...",
  voice_id: "witch_voice",
  rate: 1.0  // Normal speed for quality
});
```

---

## The Development Journey: Kiro as Co-Architect

### Week 1: The Asset Creation Marathon

Before writing a single line of code, we spent weeks on atmosphere:

**48 Szondi-Inspired Cards**
- Started with original 1940s test images
- AI-regenerated modern interpretations
- Each card mapped to specific psychological vectors

**The Perfect Witch Voice**
- Experimented with **dozens** of ElevenLabs combinations
- Tested different accents, speeds, emotional tones
- Finally found it: Slow, unsettling, subtle Japanese accent

**Visual Atmosphere**
- Neon Tokyo bathroom background
- Multiple witch silhouette designs
- Mirror effects: fog, condensation, cracks

**Key Learning:** A perfectly coded app with mediocre assets feels mediocre. We invested 30% of project time on atmosphere.

---

### Week 2: Spec-Driven Architecture

We created **4 comprehensive JSON specs** (1,500+ lines) as our single source of truth:

#### 1. Game Core Spec (450 lines)

```json
{
  "modes": {
    "normal": {
      "rounds": 3,
      "decks": ["A", "B", "C"],
      "description": "Surface-level reading"
    },
    "deep": {
      "rounds": 6,
      "decks": ["A", "B", "C", "D", "E", "F"],
      "description": "Surface + shadow analysis"
    }
  },
  "scoring": {
    "normal_mode": {
      "weights": {"fear": -1, "closer": +1}
    },
    "deep_mode": {
      "surface_weight": 1,
      "shadow_weight": 2,
      "formula": "(surface * 1 + shadow * 2) / 3"
    }
  }
}
```

**Kiro's Magic:** From this spec, Kiro generated 180 lines of production-ready scoring logic in **one shot**.

```python
# Generated by Kiro from spec
def compute_vector_scores(mode, selections):
    if mode == "normal":
        return sum(s.weight for s in selections) / len(rounds)
    else:  # deep
        surface = sum(s.weight for s in surface_selections)
        shadow = sum(s.weight for s in shadow_selections)
        return (surface * 1 + shadow * 2) / 3
```

#### 2. Interpretation & Omen Spec (550 lines)

This spec defined the **Frankenstein pipeline**:

```json
{
  "omen": {
    "pipeline": [
      "QRNG → Tone Selection (dark/ambiguous/hopeful)",
      "User Selections → Shadow Profile",
      "Gemini LLM → Narrative Generation",
      "ElevenLabs → Voice Synthesis"
    ],
    "constraints": {
      "length": "2-3 sentences, max 40 words",
      "style": "Direct trait mentions, simple language",
      "safety": "No medical advice, no definitive promises"
    }
  }
}
```

---

### Week 3: The Prompt Engineering Marathon

Getting LLM outputs right took **dozens of iterations**. Here's what we learned:

#### Persona Snapshot: 10+ Iterations

**The Challenge:** Generate 8-12 sentence personality readings that feel dark, personal, authentic—not clinical or generic.

**Early Attempts:**
- Iteration 1: Too clinical ("You exhibit defensive personality traits")
- Iteration 2: Too poetic ("In the mirrored depths of your fragmented soul...")
- Iteration 3: Too vague ("You have complex feelings about authority")

**The Breakthrough:** Concrete examples > abstract rules

```python
system_prompt = (
    "CRITICAL RULES:\n"
    "1. Use ONLY simple, everyday English words\n"
    "2. NO fancy vocabulary: no 'perceptible', 'discerning', 'counsel'\n"
    "3. Short sentences ONLY. Maximum 15 words per sentence\n"
    "4. Use concrete images, not abstract concepts\n\n"
    "BAD: 'You project an air of deep-seated purpose'\n"
    "GOOD: 'You move with purpose. Something drives you forward.'\n"
)
```

**Result:**
> "You flinch at rigid faces yet carry a small judge inside your own chest. You keep watch over others' moods, terrified of being the one who fails them. It is easier to disappear into thought than to admit how much you want someone to stay."

#### Final Omen: 15+ Iterations

**The Challenge:** Combine quantum randomness + shadow profile + user question into coherent fortune.

**Evolution:**
- Iterations 1-5: Too long (60+ words)
- Iterations 6-10: Too generic (could apply to anyone)
- Iterations 11-13: Wrong tone (too hopeful or too dark)
- Iterations 14-15: ✅ Perfect balance

**Final Prompt Strategy:**

```python
omen_prompt = f"""
Quantum seed: {qrng_value} selected tone: {tone}
Shadow profile: {shadow_profile}
User question: {user_question}

Write a 2-3 sentence omen (max 40 words) that:
- Respects the predetermined {tone} tone
- Mentions specific shadow traits DIRECTLY
- Addresses the user's question
- Uses dark imagery (mirrors, fog, shadows, night)
- NO specific locations, NO medical advice
"""
```

**Example Output:**
> "Your stubbornness clouds the glass. The job's shadow dances in the fog of your distrust. Maybe."

---

### Week 4: Steering Docs - Teaching Kiro Our Voice

We created an **870-line steering document** that became our "project bible."

#### The Three Personas

Yoru Majo has three distinct voices that must never be mixed:

**1. The Witch (Audio Persona)**
- Slow, unsettling, whispering, Japanese accent
- Only speaks through ElevenLabs TTS
- Silent on harmful queries (crisis support instead)

**2. The Scribe (Text Persona)**
- Quiet occult analyst, not theatrical
- Writes persona snapshots and deeper readings
- Calm, precise, slightly dark—NOT clinical

**3. System/UI (Neutral Voice)**
- Button labels, tooltips, accessibility text
- Neutral, non-horror, clear language

#### The Power of Concrete Examples

Instead of: "Make persona snapshot dark and atmospheric"

We wrote:

```markdown
### Persona Snapshot Style

**DO:**
- Simple, everyday English (no "perceptible", "discerning")
- Short sentences (10-15 words max)
- Concrete images, not abstract concepts

**DON'T:**
- Fancy vocabulary ("resolve", "yielding")
- Long sentences (20+ words)
- Clinical language ("personality disorder")

**Good example:**
> "You flinch at rigid faces yet carry a small judge inside."

**Bad example:**
> "Your perceptible tendency toward discerning counsel reveals yielding resolve."
```

**Impact:** Kiro maintained perfect tone across 50+ sessions without breaking character.

---

## The Technical Challenges

### Challenge 1: Szondi Score Interpretation (The Backwards Trap!)

**The Problem:** Intuitive interpretation is backwards.

**Szondi Logic:**
- **Negative score (-2.0):** User CHOSE these faces → AVOIDS/REJECTS this trait
- **Positive score (+2.0):** User REJECTED these faces → DRAWN TO/EMBRACES this trait

**Example:**
- F1 (Aggression) = -2.3 → User avoids aggression, leans toward passivity
- F6 (Suspicion) = +4.3 → User embraces suspicion, vigilance

**The Fix:**

```python
VECTOR_TRAITS = {
    "V1": {
        "negative": "avoid aggression, lean toward passivity",
        "positive": "embrace aggression, assertion, dominance"
    },
    # ... 7 more vectors
}
```

Without this, every psychological reading would have been backwards!

### Challenge 2: Mobile Audio Playback

**The Problem:** Native Web Audio API failed on mobile Safari.

**The Journey:**
1. Initial: `new Audio(url).play()` ❌ Fails on mobile
2. Attempt 2: Web Audio API ❌ Still fails
3. Solution: Migrate to Howler.js ✅ Works everywhere
4. Side effect: Dynamic jitter stopped working
5. Final: Static fake jitter (time-based)

**Key Learning:** Test on mobile early and often.

### Challenge 3: Keeping 4 LLM Outputs Consistent

**The Problem:** We generate 4 different text outputs:
1. Scorecard (visual factor scores)
2. Persona snapshot (8-12 sentences)
3. Deeper reading (2-3 paragraphs)
4. Final omen (2-3 sentences)

They must all tell the same psychological story.

**The Solution:** Iterative prompt updates with explicit references:

```python
# Persona snapshot references scorecard
persona_prompt = f"Based on these factor scores: {factor_scores}..."

# Deeper reading references persona snapshot
reading_prompt = f"Expand on this persona: {persona_snapshot_text}..."

# Omen references everything
omen_prompt = f"Shadow profile: {personality_digest}..."
```

**Process:** Test → Identify mismatches → Refine prompts → Repeat (10+ iterations)

---

## The Results: By The Numbers

### Code Generated by Kiro
- **Backend:** ~2,500 lines (Python/FastAPI)
- **Frontend:** ~4,000 lines (TypeScript/React)
- **MCP Servers:** ~800 lines (3 servers, 11 tools)
- **Specs + Steering:** ~1,500 lines (JSON + Markdown)
- **Total:** ~8,800 lines (100% generated by Kiro)

### Development Velocity
- **Week 1:** Asset creation + spec writing
- **Week 2:** Core logic (spec-driven generation)
- **Week 3:** LLM prompt engineering (50+ iterations)
- **Week 4:** MCP servers (3 servers, 11 tools) + Polish + deployment

### Prompt Engineering
- **Persona snapshot:** 10+ iterations
- **Deeper reading:** 8+ iterations
- **Final omen:** 15+ iterations
- **Guardrails:** 5+ iterations per class

---

## What We Learned

### 1. Prompt Fine-Tuning is an Art

Getting LLM outputs right took dozens of iterations. **Concrete examples beat abstract rules every time.**

Before examples:
> "Your perceptible tendency toward discerning counsel reveals a yielding resolve."

After examples:
> "You flinch at rigid faces yet carry a small judge inside your own chest."

### 2. Asset Quality Matters as Much as Code

We spent 30% of project time on assets (cards, voice, backgrounds). A perfectly coded app with mediocre assets feels mediocre.

### 3. Spec Iteration is Crucial

**The Myth:** Write perfect spec → Generate perfect code

**The Reality:** Write spec → Generate → Find gaps → Rewrite → Repeat (3-4 iterations per spec)

### 4. Steering Docs are Your Project Bible

870 lines of steering docs teaching Kiro our voice saved us **70% of prompt engineering time**.

Instead of explaining requirements in every conversation:
> "Generate the persona snapshot following steering doc style."

Kiro knew exactly what to do.

### 5. MCP: Build to Learn, Then Decide

We built **3 complete MCP servers** with **11 tools** (~800 lines) to evaluate Kiro's Model Context Protocol:

**QRNG Server (3 tools):**
- `get_quantum_random` - Fetch quantum values from ANU QRNG
- `get_quantum_batch` - Batch fetch up to 100 values
- `get_cache_status` - Monitor cache state

**Gemini Server (4 tools):**
- `generate_persona_snapshot` - Create personality readings
- `generate_deeper_reading` - Generate psychological analysis
- `generate_omen` - Create quantum-seeded fortunes
- `classify_user_input` - 4-class safety classification

**ElevenLabs Server (4 tools):**
- `generate_tts` - Convert text to speech
- `get_voice_settings` - Retrieve voice configuration
- `list_available_voices` - Browse voice library
- `estimate_duration` - Calculate audio length

**What we learned:**
- MCP is powerful for complex tool orchestration
- For simple API integrations (3 endpoints), direct calls are simpler
- Building MCP servers taught us deep integration patterns
- Engineering is about informed trade-offs, not using every feature

**Our decision:** Use MCP in Kiro IDE for development/testing, but NOT in production.

**Why this matters:** We demonstrated MCP mastery (11 working tools, complete error handling, comprehensive tests) while making a pragmatic production decision. That's real engineering—knowing when NOT to use a technology is as important as knowing how to use it.

### 6. The Frankenstein Principle

**Don't ask "Can these technologies work together?"**

**Ask "What happens if we force them to?"**

The most interesting results come from stitching together incompatible pieces:
- 1940s psychology + 2025 AI
- Quantum physics + Horror storytelling
- Real-time TTS + Static voice files

---

## The Frankenstein Moment

The final omen generation pipeline is where everything comes together:

```python
async def generate_omen(user_question: str, shadow_profile: dict):
    # 1. Quantum physics determines tone
    qrng_value = await qrng_client.get_values(1)
    tone = map_quantum_to_tone(qrng_value)
    
    # 2. Psychology provides substance
    dominant_traits = extract_dominant_traits(shadow_profile)
    rejected_traits = extract_rejected_traits(shadow_profile)
    
    # 3. AI weaves the narrative
    omen = await gemini.generate(
        tone=tone,  # From quantum physics
        traits=dominant_traits + rejected_traits,  # From psychology
        question=user_question,  # From user
        temperature=1.2  # High variation
    )
    
    # 4. Voice synthesis brings it to life
    audio = await elevenlabs.generate(
        text=omen,
        voice_id="witch_voice"
    )
    
    return omen, audio
```

**This is Frankenstein:** Taking incompatible pieces (quantum randomness, psychological theory, AI generation, voice synthesis) and creating something unexpectedly alive.

---

## Try It Yourself

**🎥 Video Demo:** [Watch on YouTube](https://youtu.be/ITtiOgtYWaU)

**💻 GitHub:** [github.com/memetcircus/Yoru_majo](https://github.com/memetcircus/Yoru_majo)

**What's Inside:**
- 4 comprehensive specs (`.kiro/specs/`)
- 870-line steering doc (`.kiro/steering/`)
- 6 architectural hooks (`.kiro/hooks/`)
- 3 MCP servers with 11 tools (`.kiro/mcp/`, `backend/mcp_servers/`)
- Complete source code (backend + frontend)
- 15+ documentation files

**Built for Kiroween 2025** 🎃

---

## Final Thoughts

Building Yoru Majo taught us that the most interesting projects come from asking "what if?" and then forcing incompatible technologies to work together.

**The Frankenstein Principle:**
1. Choose technologies that shouldn't work together
2. Find the seams where they can be stitched
3. Use AI (Kiro) to generate the connective tissue
4. Iterate until something unexpectedly alive emerges

**The result?** A haunted mirror that combines 80-year-old psychology, quantum physics, and cutting-edge AI into something that feels both ancient and futuristic.

What will you stitch together?

---

**Tags:** #kiro #ai #webdev #hackathon #frankenstein #psychology #quantum #horror

**🎥 Video Demo:** [youtu.be/ITtiOgtYWaU](https://youtu.be/ITtiOgtYWaU)

**💻 GitHub:** [github.com/memetcircus/Yoru_majo](https://github.com/memetcircus/Yoru_majo)

**Built with Kiro IDE for Kiroween 2025** 🎃

*Stitching together the impossible, one haunted mirror at a time.*

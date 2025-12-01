# Devpost Submission Guide for Yoru Majo

This document guides Kiro in updating DEVPOST.md for Kiroween 2025 hackathon submission.

---

## Key Facts

- **Hackathon:** Kiroween 2025 (NOT 2024!)
- **Categories:** 
  - Primary: Frankenstein (stitching incompatible technologies)
  - Bonus: Costume Contest (haunting, polished UI)
- **Submission Date:** December 5, 2025
- **GitHub:** Public repo, demo URL shared privately with judges only

---

## Critical Points to Include

### 1. Asset Creation Journey (Human-Led)
- **48 Szondi-inspired cards:** AI-regenerated from original 1940s test cards
- **ElevenLabs voice:** Dozens of experiments to find perfect Japanese-accented witch voice
- **Custom backgrounds:** Neon Tokyo bathroom, witch silhouettes
- **Static voice files:** Pre-generated from ElevenLabs API for instant playback

### 2. Cutting-Edge AI Stack
- **Google Gemini Flash 2.5:** Most stable version (NOT "latest")
- **ElevenLabs v3:** Newest voice model
- **ANU QRNG:** True quantum randomness

### 3. LLM Prompt Fine-Tuning (CRITICAL - Must Emphasize!)

Extensive iterative prompt engineering with Kiro:

**Persona Snapshot Prompts:**
- 8-12 sentences, 120-150 words
- Simple everyday English (no fancy words)
- Short sentences (10-15 words max)
- Concrete images, not abstract concepts
- Dark but accessible

**Deeper Reading Prompts:**
- 2-3 paragraphs, 200-250 words
- Anti-repetition: Jump into NEW insights
- Focus on WHY and HOW
- Unique metaphors (different from persona snapshot)
- Explain consequences and patterns

**Final Omen Prompts (Frankenstein Mixture!):**
- User card selections → Shadow profile
- QRNG value → Tone selection (dark/ambiguous/hopeful)
- Gemini LLM → Omen generation
- Result: Quantum-seeded, psychologically-grounded fortune
- 2-3 sentences, max 40 words
- Direct trait mentions
- Mode-aware (surface vs shadow in deep mode)

**Guardrails Prompts:**
- 4-class classification (relevant/irrelevant/inappropriate/harmful)
- Witch response fine-tuning for each class
- Safety-first approach with crisis support

### 4. Scorecard System (Must Highlight!)

**Deep Mode Complexity:**
- Column charts showing surface vs shadow scores
- Tooltips explaining each factor
- Visual tension indicators

**Prompt Alignment Challenge:**
- Scorecard outputs → Persona snapshot
- Persona snapshot → Deeper reading
- All aligned → Final omen
- Iterative prompt updates to maintain consistency across all outputs

### 5. Mobile Challenges

**Audio Playback Issues:**
- Initial: Native Web Audio API failed on mobile Safari
- Solution: Migrated to Howler.js for cross-browser compatibility

**Jitter Effect:**
- Initial: Dynamic audio analyzer-based jitter
- Problem: Howler.js incompatibility
- Solution: Static fake jitter (time-based, no audio analysis)

**Other Mobile Issues:**
- Tap highlight removal (WebKit-specific)
- Touch event handling
- Responsive design adjustments

### 6. Spec Iteration Process

**NOT first-try success:**
- Multiple spec iterations before finding right structure
- Experimented with different levels of detail
- Refined hook architecture through trial and error
- Final specs: 1,500+ lines across 4 files

### 7. What It Does (Complete List)

After ritual completion, users receive:
1. **Scorecard:** Visual factor scores (F1-F8) with surface/shadow comparison (deep mode)
2. **Persona Snapshot:** 8-12 sentence dark personality reading
3. **Deeper Reading:** 2-3 paragraph psychological analysis
4. **Ritual Hint:** Short occult suggestion (1-2 sentences)
5. **Final Omen:** Quantum-seeded fortune based on user question

---

## Frankenstein Stack Justification

### 1940s Psychology + 2025 AI
- Szondi Test (1947) → 8-vector personality system
- Google Gemini Flash 2.5 → Modern LLM analysis
- Result: Classic psychological framework powered by cutting-edge AI

### Quantum Physics + Horror Storytelling
- ANU QRNG → True quantum randomness
- User selections → Shadow profile
- LLM → Narrative generation
- Result: Scientifically unpredictable, psychologically grounded fortunes

### Real-time TTS + Static Voice Files
- ElevenLabs v3 API → Dynamic persona snapshot reading
- Pre-generated MP3s → Static witch voice lines
- Result: Hybrid audio system (fast + high quality)

### Japanese Horror + Web Technologies
- J-Horror Aesthetics → Neon Tokyo, witch silhouettes
- React + TypeScript → Modern web framework
- Result: Atmospheric horror in the browser

---

## Costume Contest Justification

### Visual Design
- Custom assets: 48 AI-regenerated cards, neon Tokyo bathroom, witch silhouettes
- Animations: Breathing witch, hand movement, jitter effects
- Effects: Mirror fog, condensation, cracks, glitches
- Typography: Rock Salt (hand-written, eerie), Cinzel (elegant, occult)

### Audio Design
- Voice: Dozens of ElevenLabs experiments for perfect Japanese-accented witch
- Static files: Pre-generated for instant playback
- Dynamic TTS: Real-time persona snapshot reading
- Ambient: Whisper SFX, background music

### Polish
- Responsive design (mobile + desktop)
- Accessibility features
- Error handling with atmospheric fallbacks
- Smooth transitions and animations

---

## What We Learned

1. **Prompt fine-tuning is an art:** Took dozens of iterations to get persona snapshot, deeper reading, and omen prompts right
2. **Asset quality matters:** Time spent on cards, voice, and backgrounds paid off
3. **Spec iteration is crucial:** Multiple attempts needed to find right structure
4. **Mobile is hard:** Audio playback, touch events, and responsive design require special attention
5. **Scorecard alignment:** Keeping all LLM outputs consistent requires careful prompt engineering

---

## What's Next for Yoru Majo

- **Expanded Deck System:** Additional card sets for deeper analysis
- **Multilingual Support:** Japanese, Spanish, French voices
- **Social Features:** Share persona snapshots, compare shadow profiles
- **Advanced Analytics:** Track personality patterns over time
- **Mobile App:** Native iOS/Android with offline mode
- **Therapeutic Integration:** Partner with mental health professionals for safe, guided self-exploration

---

## MCP Note

We evaluated MCP but chose NOT to implement it. Reason: Simple API integrations (3 endpoints) didn't justify the complexity. Direct implementation was more appropriate for our use case. MCP files removed from project.

---

## GitHub Strategy

- **Public:** Full source code, documentation, specs, hooks, steering
- **Private:** Demo URL (shared with judges only)
- **README:** Focus on technical architecture and Kiro usage

---

## Tone & Style

- Professional but enthusiastic
- Technical depth without jargon
- Show, don't just tell (code examples, specific numbers)
- Emphasize human effort (asset creation, prompt tuning) alongside Kiro's code generation
- Frankenstein theme: "stitching together" metaphors
- Costume theme: "polished horror" aesthetic

---

End of guide.

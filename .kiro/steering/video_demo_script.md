# Video Demo Script for Kiroween 2025

**Target Duration**: 3 minutes maximum (judges not required to watch beyond 3 min)  
**Current Intro**: 14 seconds (background video + witch entering mirror + witch calling)

---

## Hackathon Requirements

From official rules:
> The video portion of the Submission:
> - should be less than three (3) minutes
> - should include footage that shows the Project functioning on the device for which it was built
> - must not include third party trademarks, or copyrighted music

**Categories:**
- Primary: Frankenstein (stitching incompatible technologies)
- Bonus: Costume Contest (haunting, polished UI)

---

## Video Structure (3 Minutes Total) - UPDATED

### 0:00-0:14 - Opening (14 seconds) ✅ DONE
- Background video (bathroom mirror)
- Witch entering mirror
- Witch calling/summoning
- **Atmosphere established**

### 0:14-1:07 - Szondi Introduction (53 seconds) ✅ DONE
**Voiceover:**
> "In the 1940s, psychiatrist Leopold Szondi created a test that didn't ask you to describe yourself — it forced you to choose. Which faces you'd never want to meet in a dark hallway… and which ones you'd let step closer. He believed those choices pointed to the impulses you were taught to bury, the parts of you pushed into the dark. We brought that test back to life with new cards and a new kind of horror experience. Now it lives inside a haunted bathroom mirror — watching which faces you fear, and which you secretly invite in."

**Screen:**
- Szondi's original photo (with cards)
- Original Szondi card box photo
- Text overlay: "1947 - The Szondi Test"
- Morph/fade to Yoru Majo cards
- Text overlay: "2025 - Yoru Majo"
- Show cards from game

### 1:07-1:17 - Gameplay Demo (10 seconds) ✅ DONE
**Voiceover:**
> "You choose Surface or Shadow. Each round, pick two faces you fear, two you'd let closer."

**Screen (MUTED - no game audio):**
- Mode selection (Surface/Shadow)
- Surface selected
- 3 rounds gameplay (sped up 2x)
- Card selections visible

### 1:17-1:37 - Persona Snapshot (20 seconds) ✅ DONE
**Voiceover:**
> "After completing the ritual, the mirror reveals what you hide. First, a dark persona snapshot. The witch speaks what she sees."

**Screen:**
- Persona snapshot text appearing (3s)
- **Witch reading snapshot (REAL GAME AUDIO, 12s)**
- Fade to scorecard (5s)

### 1:37-2:00 - Scorecard + Deeper Reading (23 seconds) ✅ DONE
**Voiceover:**
> "Then, the scorecard appears. Eight psychological drives—fear, desire, control, chaos—all measured from your choices. A deeper reading analyzing what you hide, and why. And a ritual hint: a small suggestion from the mirror."

**Screen:**
- Scorecard bars appearing with tooltips (7s)
- Deeper reading scrolling (7s)
- Ritual hint visible (4s)
- Transition to final omen screen (5s)

### 2:00-2:25 - Final Omen (Frankenstein Moment) (25 seconds) ✅ DONE
**Voiceover:**
> "Then you ask the mirror one question. Something you're afraid to know. 'Will I lose the one thing I can't let go?' The mirror judges if your question is worthy. If it is, quantum randomness picks the tone, your choices provide the substance, and AI weaves them into your fate. This is Frankenstein: stitching the incompatible into something alive."

**Screen:**
- User typing question: "Will I lose the one thing I can't let go?" (4s)
- Loading animation (3s)
- Omen text appearing on mirror (foggy handwriting) (8s)
- **Witch reading omen (REAL GAME AUDIO, 5s)**
- Quick overlay: "QRNG + Your Choices + AI = Your Fate" (5s)

### 2:25-2:48 - Kiro Development (23 seconds) ✅ DONE
**Voiceover:**
> "So how did we build this? With Kiro. Spec-driven development—four specs defining the ritual. Six hooks stitching the pieces together. Three MCP servers with eleven tools—built to evaluate, used to learn. A steering doc teaching Kiro three personas—witch, scribe, and system. Kiro wrote the entire backend, built the haunting UI, made it responsive, refined every prompt. We built a classification system—teaching the witch when to speak. Deployed everything using Kiro—backend and frontend, live in production. Nineteen-forties psychology, twenty-twenty-five AI, quantum physics—all woven together by Kiro."

**Screen:**
- Quick cuts (2-3s each):
  - `.kiro/specs/` folder (4 files visible)
  - `.kiro/mcp/` folder (3 MCP servers visible)
  - Steering doc open in editor
  - MCP server code (qrng_server.py, gemini_server.py)
  - Code editor showing LLM prompts
  - Terminal showing deployment (deploy.sh running)
  - Quick overlay: "Kiro-Generated Scripts" (1s)
  - Backend code (FastAPI)
  - Frontend UI components
- Tech stack overlays appearing (2s each):
  - "1947 Szondi"
  - "2025 AI"
  - "Quantum Physics"
  - "Woven by Kiro"

### 2:48-3:00 - Closing (12 seconds) ✅ DONE
**Voiceover:**
> "Yoru Majo—the impossible, stitched into life."

**Screen:**
- Mirror with witch (breathing, static) (8s)
- Text overlays appearing one by one:
  - "1947 Psychology" (fade in/out)
  - "2025 AI" (fade in/out)
  - "Quantum Physics" (fade in/out)
  - "Woven by Kiro" (stays visible)
- Fade to black (2s)
- Final text (2s):
  - "Yoru Majo"
  - "Kiroween 2025"
  - "Frankenstein | Costume Contest"

---

## Narrative Themes to Emphasize

### Frankenstein Category
1. **Incompatible Technologies**: 1940s + 2025, Quantum + Horror, Static + Dynamic
2. **The Stitching Moment**: Final omen pipeline (QRNG + Shadow + LLM)
3. **Unexpected Life**: Something scientifically unpredictable yet psychologically grounded

### Costume Contest Category
1. **Polished Horror**: Custom assets, atmospheric effects, smooth animations
2. **Audio Design**: Dozens of voice experiments, hybrid audio system
3. **Visual Polish**: Mirror effects, witch animations, typography

### Kiro Usage
1. **Spec-Driven**: 80% code generation from specs
2. **Steering Docs**: Teaching Kiro our voice (3 personas)
3. **Iterative Prompts**: Dozens of refinements for persona, reading, omen
4. **Architectural Hooks**: Service contracts across sessions

---

## Voiceover Tone

- **Professional but enthusiastic**
- **Clear and concise** (judges watching many videos)
- **Technical but accessible** (show depth without jargon)
- **Emphasize the "stitching"** (Frankenstein theme)
- **Show the polish** (Costume theme)

---

## Visual Guidelines

### Must Show (Hackathon Requirement)
- ✅ Project functioning on device (web browser)
- ✅ Actual gameplay footage
- ✅ Real audio from the app
- ✅ Code/development artifacts (Kiro usage proof)

### Should Show (Category Alignment)
- ✅ Multiple technologies working together (Frankenstein)
- ✅ Polished UI and animations (Costume)
- ✅ Kiro specs, hooks, steering docs (Implementation)

### Avoid
- ❌ Third-party trademarks
- ❌ Copyrighted music (use game's own BGM or silence)
- ❌ Too much talking (show > tell)
- ❌ Static slides (keep it dynamic)

---

## Technical Setup

### Screen Recording
- Browser: Full screen gameplay
- Resolution: 1920x1080 or 1280x720
- Frame rate: 30fps minimum

### Audio
- Voiceover: Clear, professional mic
- Game audio: Actual witch voice, SFX, BGM
- Mix: Voiceover louder than game audio

### Editing
- Cuts: Quick, dynamic (not static)
- Text overlays: Brief, readable (2-3 seconds each)
- Transitions: Smooth, not distracting
- Speed: Some gameplay at 1.5-2x speed to fit in 3 min

---

## Key Moments to Capture

### Frankenstein Moments
1. Card selection → Factor scoring (psychology)
2. QRNG value → Tone selection (quantum)
3. Gemini → Omen generation (AI)
4. All three together → Final omen (Frankenstein!)

### Costume Moments
1. Witch entering mirror (opening)
2. Card selection animations (flash, sparks)
3. Scorecard visualization (charts, tooltips)
4. Omen text on foggy mirror (typography)
5. Witch speaking with jitter effect (audio-visual sync)

### Kiro Moments
1. Spec files in `.kiro/specs/`
2. Steering doc in editor
3. LLM prompts in code
4. Terminal showing deployment

---

## Backup Plan (If Over 3 Minutes)

**Priority Order** (keep these):
1. Opening (14s) - Atmosphere
2. Hook & Categories (16s) - Context
3. Gameplay Demo (30s) - Core functionality
4. Final Omen (30s) - Frankenstein moment
5. Closing (10s) - Branding

**Can Compress** (if needed):
- Frankenstein Stack explanation (30s → 20s)
- Outputs section (30s → 20s)
- Kiro Development (20s → 15s)

**Total Minimum**: ~2:30 (leaves 30s buffer)

---

## Script Variations

### Short Version (If Tight on Time)
> "Yoru Majo stitches together 1940s psychology, quantum physics, and 2025 AI into a haunted mirror ritual. Choose faces, reveal your shadow, ask your fate. Built with Kiro using specs, steering docs, and iterative prompts."

### Long Version (If Have Time)
> "Yoru Majo - Night Witch. A psychological horror ritual for Kiroween 2025. We stitched together incompatible technologies: the Szondi Test from 1947, Google Gemini Flash 2.5, quantum randomness from ANU QRNG, and ElevenLabs voice synthesis. Choose faces you fear and faces you'd let closer. Your selections reveal your shadow profile through an 8-vector personality system. After the ritual, receive a scorecard, a dark persona snapshot read by the witch, and a quantum-seeded omen. Ask the mirror a question. Quantum randomness selects the tone, your shadow profile provides the substance, and Gemini weaves them into your fate. This is Frankenstein: taking incompatible pieces and creating something unexpectedly alive. Built with Kiro using spec-driven development, steering docs, and dozens of LLM prompt refinements."

---

## Post-Production Checklist

- [ ] Video under 3 minutes
- [ ] Shows project functioning
- [ ] No copyrighted music
- [ ] No third-party trademarks
- [ ] Uploaded to YouTube/Vimeo
- [ ] Set to public/unlisted
- [ ] Link added to Devpost submission

---

End of video demo script.

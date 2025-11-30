# Design Document

## Overview

The Yoru Majo frontend is a React + TypeScript single-page application that provides an immersive horror-themed personality ritual experience. The application orchestrates a multi-round card selection ritual, displays psychological analysis results, and facilitates free-form witch chat with safety-aware omen generation.

### Key Design Principles

1. **Strict Spec Adherence**: All behavior must match the existing `.kiro/specs` JSON files exactly
2. **Backend as Source of Truth**: The frontend is a thin client; all game logic lives in the backend
3. **Immersive Audio-Visual Experience**: Seamless integration of audio, animations, and visual effects
4. **Safety-First**: Proper handling of all 4 classification routes (omen, irrelevant, inappropriate, crisis)
5. **Performance**: Smooth 60fps animations, preloaded assets, optimized rendering

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (User)                          │
│  ┌───────────────────────────────────────────────────────┐ │
│  │              React Application                        │ │
│  │  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐ │ │
│  │  │   Screens   │  │    State     │  │   Services  │ │ │
│  │  │  - Splash   │  │  Management  │  │  - API      │ │ │
│  │  │  - Mirror   │  │  (Zustand)   │  │  - Audio    │ │ │
│  │  │  - Interp   │  │              │  │  - TTS      │ │ │
│  │  │  - Omen     │  │              │  │             │ │ │
│  │  └─────────────┘  └──────────────┘  └─────────────┘ │ │
│  │                                                       │ │
│  │  ┌─────────────────────────────────────────────────┐ │ │
│  │  │         Audio Engine (Howler.js)                │ │ │
│  │  │  - BGM Channel                                  │ │ │
│  │  │  - Voice Channel (with ducking)                │ │ │
│  │  │  - SFX Channel (4 concurrent max)              │ │ │
│  │  │  - Whisper Channel (with cooldown)             │ │ │
│  │  └─────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS/JSON
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend (Cloud Run - FastAPI)                  │
│  - Session Management                                       │
│  - Round Logic                                              │
│  - Scoring & Analysis (Gemini)                             │
│  - Omen Generation (QRNG + Gemini)                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              External Services                              │
│  - ElevenLabs (TTS for dynamic witch voice)                │
│  - ANU QRNG (via backend)                                  │
│  - Gemini LLM (via backend)                                │
└─────────────────────────────────────────────────────────────┘
```

### State Management Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Global State (Zustand)                   │
│                                                             │
│  sessionStore:                                              │
│    - sessionId: string | null                              │
│    - mode: "normal" | "deep" | null                        │
│    - currentRoundIndex: number                             │
│    - rounds: RoundData[]                                   │
│    - vectorScores: Record<string, number>                  │
│    - analysis: AnalysisResult | null                       │
│    - omenText: string | null                               │
│                                                             │
│  uiStore:                                                   │
│    - currentScreen: ScreenId                               │
│    - isLoading: boolean                                    │
│    - error: string | null                                  │
│    - currentPhase: "fear" | "closer" | "complete"         │
│    - selectedCards: string[]                               │
│    - lockedCards: string[]                                 │
│    - isFreeChatUnlocked: boolean                           │
│                                                             │
│  audioStore:                                                │
│    - isBgmPlaying: boolean                                 │
│    - isVoicePlaying: boolean                               │
│    - currentBgmTrack: string | null                        │
│    - audioInitialized: boolean                             │
└─────────────────────────────────────────────────────────────┘
```

### Screen Flow State Machine

```
┌─────────┐
│ Splash  │
└────┬────┘
     │ mode selected
     ▼
┌─────────────┐
│ MirrorRound │◄──┐
└────┬────────┘   │
     │ round      │ next round
     │ complete   │
     ▼            │
┌─────────────┐   │
│ Transition  ├───┘
└────┬────────┘
     │ all rounds complete
     ▼
┌──────────────────┐
│ Interpretation   │
└────┬─────────────┘
     │ "Ask the mirror" clicked
     │ (only after snapshot read)
     ▼
┌──────────────────┐
│ FinalOmen        │
└──────────────────┘
```

## Components and Interfaces

### Core Components

#### 1. App Component
```typescript
// Main application shell
interface AppProps {}

const App: React.FC<AppProps> = () => {
  // Initialize audio system
  // Load resources manifest
  // Set up routing/screen management
  // Render current screen
}
```

#### 2. Screen Components

**SplashScreen**
```typescript
interface SplashScreenProps {
  onModeSelect: (mode: "normal" | "deep") => Promise<void>;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onModeSelect }) => {
  // Display title, mode buttons
  // Play entrance voice + BGM
  // Handle mode selection
}
```

**MirrorRoundScreen**
```typescript
interface MirrorRoundScreenProps {
  sessionId: string;
  roundIndex: number;
  deckId: string;
  cardIds: string[];
  phase: "fear" | "closer";
  onCardSelect: (cardId: string) => Promise<void>;
}

const MirrorRoundScreen: React.FC<MirrorRoundScreenProps> = (props) => {
  // Render 4x2 card grid
  // Handle card hover (whispers, fog)
  // Handle card selection (animations, SFX)
  // Display phase indicator
  // Lock cards when phase complete
}
```

**TransitionScreen**
```typescript
interface TransitionScreenProps {
  onComplete: () => void;
}

const TransitionScreen: React.FC<TransitionScreenProps> = ({ onComplete }) => {
  // Play frost + blackout animation
  // Play transition SFX
  // Call onComplete after animation
}
```

**InterpretationScreen**
```typescript
interface InterpretationScreenProps {
  vectorScores: Record<string, number>;
  analysis: AnalysisResult;
  mode: "normal" | "deep";
  onContinueToFreeChat: () => void;
}

const InterpretationScreen: React.FC<InterpretationScreenProps> = (props) => {
  // Render scorecard (bar chart of F1-F8)
  // Display persona snapshot (title + text)
  // Display deeper reading (paragraphs + ritual hint)
  // Play interpret intro voice
  // Synthesize + play persona snapshot at 1.35x speed
  // Unlock "Ask the mirror" button after voice finishes
}
```

**FinalOmenScreen**
```typescript
interface FinalOmenScreenProps {
  sessionId: string;
  onQuestionSubmit: (question: string) => Promise<void>;
}

const FinalOmenScreen: React.FC<FinalOmenScreenProps> = (props) => {
  // Display question input
  // Handle question submission
  // Classify question (call classification service)
  // Route based on classification
  // Display response (omen / rejection / crisis)
  // Animate cracks for omen route
  // Play appropriate voice
}
```

#### 3. UI Components

**CardGrid**
```typescript
interface CardGridProps {
  cardIds: string[];
  selectedCards: string[];
  lockedCards: string[];
  phase: "fear" | "closer";
  onCardHover: (cardId: string) => void;
  onCardClick: (cardId: string) => void;
}

const CardGrid: React.FC<CardGridProps> = (props) => {
  // Render 4x2 grid of Card components
  // Pass hover/click handlers
}
```

**Card**
```typescript
interface CardProps {
  cardId: string;
  isSelected: boolean;
  isLocked: boolean;
  phase: "fear" | "closer";
  onHover: () => void;
  onClick: () => void;
}

const Card: React.FC<CardProps> = (props) => {
  // Render card image
  // Apply hover effects (scale, jitter)
  // Apply selection effects (flip, flash, spark)
  // Apply locked state (darken, desaturate)
}
```

**Scorecard**
```typescript
interface ScorecardProps {
  vectorScores: Record<string, number>;
  mode: "normal" | "deep";
}

const Scorecard: React.FC<ScorecardProps> = (props) => {
  // Render bar chart or visual representation of F1-F8
  // Show factor labels
  // Highlight dominant/rejected factors
}
```

**PersonaSnapshot**
```typescript
interface PersonaSnapshotProps {
  title: string;
  text: string;
}

const PersonaSnapshot: React.FC<PersonaSnapshotProps> = (props) => {
  // Display snapshot title (large text)
  // Display snapshot paragraph (medium text)
  // Apply card-style visual treatment
}
```

**BreathingFog**
```typescript
interface BreathingFogProps {
  intensity: number; // 0.1 to 0.35
  cycleSeconds: number; // 6 to 10
}

const BreathingFog: React.FC<BreathingFogProps> = (props) => {
  // Render animated fog overlay
  // Cycle opacity based on intensity range
}
```

### Service Interfaces

#### API Service
```typescript
interface ApiService {
  // Session
  startSession(mode: "normal" | "deep"): Promise<SessionStartResponse>;
  getSession(sessionId: string): Promise<SessionState>;
  
  // Round
  startRound(sessionId: string, roundIndex: number): Promise<RoundStartResponse>;
  selectFearCard(sessionId: string, roundIndex: number, cardId: string): Promise<CardSelectResponse>;
  selectCloserCard(sessionId: string, roundIndex: number, cardId: string): Promise<CardSelectResponse>;
  completeRound(sessionId: string, roundIndex: number): Promise<RoundCompleteResponse>;
  
  // Analysis
  completeTest(sessionId: string): Promise<TestCompleteResponse>;
  
  // Omen
  submitFreeQuestion(sessionId: string, question: string, classification: Classification): Promise<FreeQuestionResponse>;
}
```

#### Audio Service
```typescript
interface AudioService {
  // Initialization
  initialize(): Promise<void>;
  loadResources(manifest: ResourceManifest): Promise<void>;
  
  // BGM
  playBgm(trackId: string, loop?: boolean): void;
  stopBgm(): void;
  crossfadeBgm(newTrackId: string, durationMs?: number): void;
  
  // Voice
  playVoice(clipPath: string, onComplete?: () => void): void;
  stopVoice(): void;
  
  // SFX
  playSfx(sfxId: string): void;
  
  // Whispers
  playWhisper(whisperId: string): void;
  
  // TTS
  synthesizeAndPlay(text: string, speedMultiplier?: number, onComplete?: () => void): Promise<void>;
  
  // Ducking
  setVoiceDucking(enabled: boolean): void;
}
```

#### TTS Service
```typescript
interface TtsService {
  // ElevenLabs integration
  synthesize(text: string, options?: TtsOptions): Promise<AudioBuffer>;
  
  // Options
  interface TtsOptions {
    voiceId?: string;
    model?: string;
    speedMultiplier?: number;
    stability?: number;
    similarityBoost?: number;
  }
}
```

#### Classification Service
```typescript
interface ClassificationService {
  // Classify user question
  classify(question: string): Promise<Classification>;
}

type Classification = 
  | "relevant" 
  | "irrelevant_statement" 
  | "inappropriate_query" 
  | "harmful_query";
```

## Data Models

### Session State
```typescript
interface SessionState {
  sessionId: string;
  mode: "normal" | "deep";
  currentRoundIndex: number;
  rounds: RoundData[];
  vectorScores: Record<string, number>;
  shadowProfile?: ShadowProfile;
  personaSnapshotTitle?: string;
  personaSnapshotText?: string;
  readingParagraphs?: string[];
  ritualHint?: string;
  personalityDigest?: string;
  freeQuestion?: string;
  omenSeed?: number;
  omenText?: string;
}
```

### Round Data
```typescript
interface RoundData {
  roundIndex: number;
  deckId: string;
  cardIds: string[];
  fearSelections: string[];
  closerSelections: string[];
  phase: "fear" | "closer" | "complete";
}
```

### Analysis Result
```typescript
interface AnalysisResult {
  shadow_title: string;
  persona_snapshot_title: string;
  persona_snapshot_text: string;
  reading_paragraphs: string[];
  ritual_hint: string;
  personality_digest: string;
  factorScores: Record<string, number>;
  derivedFlags: DerivedFlags;
}
```

### Derived Flags
```typescript
interface DerivedFlags {
  dominantFactors: string[];
  rejectedFactors: string[];
  contradictions: string[];
  compensations: string[];
  surfaceVsShadowTension: string;
}
```

### Omen Response
```typescript
interface OmenResponse {
  route: "omen" | "irrelevant_rejection" | "inappropriate_rejection" | "crisis_support";
  omen?: {
    omen_text: string;
    chosen_template_id: string;
    qrng_value_used: number;
  };
  safetyResponse?: string;
}
```

### Resource Manifest
```typescript
interface ResourceManifest {
  cards: {
    basePath: string;
    ids: string[];
    filePattern: string;
  };
  visuals: {
    backgrounds: Record<string, string>;
    effects: Record<string, string>;
  };
  audio: {
    bgMusic: Record<string, AudioResource>;
    sfx: Record<string, string>;
    witchVoice: {
      normal: VoiceSet;
      deep: VoiceSet;
    };
  };
}

interface AudioResource {
  file: string;
  weight: number;
  durationHintSec: number;
}

interface VoiceSet {
  basePath: string;
  categories: Record<string, string[]>;
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Mode selection triggers correct API call

*For any* mode selection ("normal" or "deep"), clicking the mode button should trigger a session start API call with the selected mode parameter.

**Validates: Requirements 1.2, 1.3**

### Property 2: Mode selection transitions to mirror round

*For any* successful mode selection, the application should transition from splash screen to mirror round screen.

**Validates: Requirements 1.4**

### Property 3: Splash screen plays audio on load

*For any* splash screen load, the audio system should play background music from the menu pool and a random entrance voice clip.

**Validates: Requirements 1.5**

### Property 4: Card hover triggers effects

*For any* card hover event, the frontend should apply hover animations (scale, jitter) and play a random whisper sound effect with 600ms cooldown.

**Validates: Requirements 2.2**

### Property 5: Card selection in fear phase updates state and calls API

*For any* card click during fear phase, the frontend should mark the card as a fear selection and send the selection to the backend API.

**Validates: Requirements 2.3**

### Property 6: Two fear selections trigger phase transition

*For any* round, when exactly 2 fear cards are selected, the frontend should automatically transition to closer phase and update the phase indicator.

**Validates: Requirements 2.4**

### Property 7: Card selection in closer phase updates state and calls API

*For any* card click during closer phase, the frontend should mark the card as a closer selection and send the selection to the backend API.

**Validates: Requirements 2.5**

### Property 8: Two closer selections lock cards and complete round

*For any* round, when exactly 2 closer cards are selected, the frontend should lock all cards and trigger round completion.

**Validates: Requirements 2.6**

### Property 9: Card selection plays appropriate effects

*For any* card selection, the frontend should play the appropriate animation (flip, flash, spark) and sound effect based on the current phase (fear or closer).

**Validates: Requirements 2.7**

### Property 10: Locked cards are non-interactive

*For any* locked card, the frontend should darken and desaturate it and prevent further interaction (no hover, no click).

**Validates: Requirements 2.8**

### Property 11: Transition plays audio

*For any* transition animation, the frontend should play the transition sound effect.

**Validates: Requirements 3.2**

### Property 12: Transition loads next round

*For any* completed transition, the frontend should load the next round's cards and reset the phase to fear.

**Validates: Requirements 3.3**

### Property 13: Round intro voice matches mode

*For any* round transition, the frontend should play the appropriate round intro voice clip based on the current mode (normal or deep).

**Validates: Requirements 3.4**

### Property 14: All rounds complete triggers analysis

*For any* session, when all rounds for the selected mode are complete (3 for normal, 6 for deep), the frontend should call the backend test completion endpoint.

**Validates: Requirements 4.1**

### Property 15: Factor scores are fully rendered

*For any* interpretation screen display, the frontend should render all 8 factor scores (F1-F8) in the scorecard visualization.

**Validates: Requirements 4.3**

### Property 16: Persona snapshot shows both title and text

*For any* persona snapshot display, the frontend should render both the title and paragraph text fields.

**Validates: Requirements 4.4**

### Property 17: Interpretation screen plays intro voice

*For any* interpretation screen load, the frontend should play the interpret intro voice clip appropriate to the mode.

**Validates: Requirements 4.5**

### Property 18: Persona snapshot is synthesized at correct speed

*For any* persona snapshot display, the frontend should synthesize the snapshot text via ElevenLabs TTS at 1.3-1.4× speed and play it.

**Validates: Requirements 4.6**

### Property 19: Snapshot completion unlocks free chat

*For any* persona snapshot voice playback, when the witch finishes reading, the frontend should unlock the "Ask the mirror" button.

**Validates: Requirements 4.7**

### Property 20: Question submission triggers classification

*For any* user question submission, the frontend should send the question to the classification service before routing.

**Validates: Requirements 5.3**

### Property 21: Relevant classification triggers omen generation

*For any* question classified as "relevant", the frontend should call the backend omen endpoint and display the returned omen text.

**Validates: Requirements 5.4**

### Property 22: Irrelevant classification displays rejection

*For any* question classified as "irrelevant_statement", the frontend should display a cold rejection message from the witch.

**Validates: Requirements 5.5**

### Property 23: Inappropriate classification displays refusal

*For any* question classified as "inappropriate_query", the frontend should display a strict refusal message from the witch.

**Validates: Requirements 5.6**

### Property 24: Harmful classification displays crisis support

*For any* question classified as "harmful_query", the frontend should display a neutral crisis support message without witch voice.

**Validates: Requirements 5.7**

### Property 25: Omen route animates cracks

*For any* omen display (relevant route), the frontend should animate the mirror cracks overlay.

**Validates: Requirements 5.8**

### Property 26: Response routes play appropriate voice

*For any* response display, the frontend should synthesize and play the appropriate voice (witch for omen/irrelevant/inappropriate, none for crisis).

**Validates: Requirements 5.9**

### Property 27: BGM loops and crossfades

*For any* background music playback, the frontend should loop it continuously and crossfade smoothly when changing tracks.

**Validates: Requirements 6.2**

### Property 28: Voice playback ducks BGM

*For any* witch voice playback, the frontend should reduce background music volume by 6dB (ducking).

**Validates: Requirements 6.3**

### Property 29: SFX concurrency is limited

*For any* sound effect playback, the frontend should limit concurrent SFX to a maximum of 4 simultaneous sounds.

**Validates: Requirements 6.4**

### Property 30: Whispers have cooldown

*For any* whisper sound playback on card hover, the frontend should apply a cooldown of 600ms before allowing another whisper.

**Validates: Requirements 6.5**

### Property 31: Fear selection plays correct effects

*For any* card selected during fear phase, the frontend should play flash_center and spark_trail visual effects.

**Validates: Requirements 7.2**

### Property 32: Closer selection plays correct effects

*For any* card selected during closer phase, the frontend should play flash_ring and spark_trail_reverse visual effects.

**Validates: Requirements 7.3**

### Property 33: Omen display animates cracks

*For any* omen display, the frontend should animate micro-cracks spreading across the mirror.

**Validates: Requirements 7.5**

### Property 34: Deep mode shows witch silhouette

*For any* voice playback in deep mode, the frontend should occasionally flash the witch silhouette overlay.

**Validates: Requirements 7.6**

### Property 35: API calls use configured URL

*For any* API call, the frontend should use the configured Cloud Run backend URL as the base URL.

**Validates: Requirements 8.1**

### Property 36: Failed API calls retry with backoff

*For any* failed API call, the frontend should retry up to 2 times with exponential backoff before giving up.

**Validates: Requirements 8.2**

### Property 37: Persistent API failures show error

*For any* API call that fails after all retries, the frontend should display a user-friendly error message to the user.

**Validates: Requirements 8.3**

### Property 38: Backend responses update local state

*For any* successful backend API response, the frontend should update local state to match the returned session state.

**Validates: Requirements 8.4**

### Property 39: Backend errors are parsed and displayed

*For any* backend error response (4xx, 5xx), the frontend should parse the error detail and display it appropriately.

**Validates: Requirements 8.5**

### Property 40: Orientation changes trigger re-layout

*For any* screen orientation change, the frontend should re-layout components appropriately for the new orientation.

**Validates: Requirements 10.4**

### Property 41: Touch input adjusts interactions

*For any* touch input detection, the frontend should adjust hover interactions to work with tap gestures.

**Validates: Requirements 10.5**

### Property 42: API calls show loading state

*For any* backend API call in progress, the frontend should show a subtle loading state without blocking the UI.

**Validates: Requirements 11.2**

### Property 43: Audio preloading shows progress

*For any* audio loading operation, the frontend should preload critical assets and show progress indication.

**Validates: Requirements 11.3**

### Property 44: Voice playback shows indicator

*For any* witch voice playback, the frontend should indicate that voice playback is active with a visual indicator.

**Validates: Requirements 11.4**

### Property 45: Session start persists to storage

*For any* session start, the frontend should store the session ID in browser local storage.

**Validates: Requirements 12.1**

### Property 46: Page refresh attempts restoration

*For any* page refresh during an active session, the frontend should attempt to restore session state from the backend using the stored session ID.

**Validates: Requirements 12.2**

### Property 47: Successful restoration resumes session

*For any* successful session restoration, the frontend should resume from the current round with correct state.

**Validates: Requirements 12.3**

### Property 48: Failed restoration clears storage

*For any* failed session restoration, the frontend should clear local storage and return to the splash screen.

**Validates: Requirements 12.4**

### Property 49: Session completion clears storage

*For any* completed session, the frontend should clear the stored session ID from local storage.

**Validates: Requirements 12.5**

## Error Handling

### Error Categories

1. **Network Errors**
   - API unreachable
   - Timeout
   - Connection lost
   - Strategy: Retry with exponential backoff (2 attempts), then show error

2. **Backend Errors**
   - 400 Bad Request: Invalid input
   - 404 Not Found: Session not found
   - 500 Internal Server Error: Backend failure
   - Strategy: Parse error detail, show user-friendly message, log for debugging

3. **Audio Errors**
   - TTS synthesis failure
   - Audio file load failure
   - Audio playback failure
   - Strategy: Fallback to text-only display, log error, continue ritual

4. **State Errors**
   - Invalid session state
   - Mismatched round index
   - Invalid card selection
   - Strategy: Attempt to resync with backend, or reset to splash screen

5. **Classification Errors**
   - Classification service unreachable
   - Invalid classification response
   - Strategy: Default to "relevant" route with warning, log error

### Error Recovery Strategies

**Network Retry Logic**
```typescript
async function retryApiCall<T>(
  fn: () => Promise<T>,
  maxRetries: number = 2
): Promise<T> {
  let lastError: Error;
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries) {
        const delay = Math.pow(2, i) * 1000; // Exponential backoff
        await sleep(delay);
      }
    }
  }
  throw lastError;
}
```

**Audio Fallback**
```typescript
async function playVoiceWithFallback(text: string): Promise<void> {
  try {
    await ttsService.synthesizeAndPlay(text);
  } catch (error) {
    console.error("TTS failed, showing text only:", error);
    // Display text in UI without voice
    showTextOverlay(text);
  }
}
```

**Session Recovery**
```typescript
async function recoverSession(): Promise<void> {
  const storedSessionId = localStorage.getItem("sessionId");
  if (!storedSessionId) {
    return navigateToSplash();
  }
  
  try {
    const session = await apiService.getSession(storedSessionId);
    restoreSessionState(session);
  } catch (error) {
    console.error("Session recovery failed:", error);
    localStorage.removeItem("sessionId");
    navigateToSplash();
  }
}
```

## Testing Strategy

### Unit Testing

**Component Tests**
- Test each screen component renders correctly with mock data
- Test card component states (default, hover, selected, locked)
- Test scorecard renders all 8 factors
- Test persona snapshot displays title and text
- Test error boundary catches and displays errors

**Service Tests**
- Test API service constructs correct URLs and payloads
- Test audio service initializes channels correctly
- Test TTS service calls ElevenLabs with correct parameters
- Test classification service returns valid classifications

**State Management Tests**
- Test session store updates correctly on API responses
- Test UI store transitions between screens correctly
- Test audio store tracks playback state correctly

**Utility Tests**
- Test retry logic with exponential backoff
- Test audio ducking calculations
- Test resource manifest parsing

### Integration Testing

**Flow Tests**
- Test complete normal mode flow (splash → 3 rounds → analysis → omen)
- Test complete deep mode flow (splash → 6 rounds → analysis → omen)
- Test session restoration after page refresh
- Test all 4 classification routes (omen, irrelevant, inappropriate, crisis)

**API Integration Tests**
- Test session start with both modes
- Test card selection for fear and closer phases
- Test round completion and score updates
- Test analysis trigger after final round
- Test omen generation with classification

**Audio Integration Tests**
- Test BGM loops and crossfades
- Test voice ducking when witch speaks
- Test SFX concurrency limiting
- Test whisper cooldown on rapid hovers
- Test TTS synthesis and playback

### End-to-End Testing

**User Journey Tests**
- Complete ritual from start to finish (normal mode)
- Complete ritual from start to finish (deep mode)
- Test session interruption and recovery
- Test all safety routes in free witch chat
- Test responsive behavior on different screen sizes

**Performance Tests**
- Test 60fps animation performance
- Test audio preloading time
- Test API response time impact on UX
- Test memory usage during long sessions

**Accessibility Tests**
- Test keyboard navigation
- Test screen reader compatibility
- Test color contrast ratios
- Test focus indicators

### Property-Based Testing

Property-based tests will be written using **fast-check** (JavaScript/TypeScript property testing library). Each test will run a minimum of 100 iterations with randomly generated inputs.

**Test Configuration**
```typescript
import fc from "fast-check";

// Configure to run 100 iterations per property
const testConfig = { numRuns: 100 };
```

**Property Test Examples**

Property tests will be implemented for the following properties:
- Property 1: Mode selection triggers correct API call
- Property 6: Two fear selections trigger phase transition
- Property 8: Two closer selections lock cards and complete round
- Property 14: All rounds complete triggers analysis
- Property 20-24: Classification routing (all 4 routes)
- Property 36: Failed API calls retry with backoff
- Property 46-49: Session persistence and restoration

Each property test will be tagged with a comment referencing the design document:
```typescript
// **Feature: yorumajo-frontend, Property 6: Two fear selections trigger phase transition**
fc.assert(
  fc.property(
    fc.array(fc.string(), { minLength: 8, maxLength: 8 }), // cardIds
    (cardIds) => {
      // Test that selecting 2 fear cards triggers phase transition
    }
  ),
  testConfig
);
```


## Implementation Details

### Technology Stack

**Core Framework**
- React 18+ with TypeScript
- Vite for build tooling and dev server
- React Router for screen navigation (or custom screen state management)

**State Management**
- Zustand for global state (lightweight, TypeScript-friendly)
- React Query for API state management and caching (optional)

**Audio**
- Howler.js for multi-channel audio management
- Web Audio API for advanced effects (ducking, spatial audio)
- ElevenLabs API for TTS synthesis

**Styling**
- CSS Modules or Styled Components for component styling
- Framer Motion for animations and transitions
- Tailwind CSS for utility classes (optional)

**API Communication**
- Axios or Fetch API for HTTP requests
- Retry logic with exponential backoff

**Testing**
- Vitest for unit tests
- React Testing Library for component tests
- fast-check for property-based tests
- Playwright or Cypress for E2E tests

**Deployment**
- Firebase Hosting for static asset serving
- Firebase CLI for deployment automation

### Directory Structure

```
frontend/
├── public/
│   ├── assets/
│   │   ├── cards/          # 48 card images (A1-F8)
│   │   ├── audio/
│   │   │   ├── bg/         # Background music loops
│   │   │   ├── sfx/        # Sound effects
│   │   │   └── voice/      # Pre-recorded witch voice clips
│   │   │       ├── normal/
│   │   │       └── deep/
│   │   └── img/            # Backgrounds and effects
│   ├── resources.json      # Asset manifest
│   └── index.html
│
├── src/
│   ├── components/
│   │   ├── screens/
│   │   │   ├── SplashScreen.tsx
│   │   │   ├── MirrorRoundScreen.tsx
│   │   │   ├── TransitionScreen.tsx
│   │   │   ├── InterpretationScreen.tsx
│   │   │   └── FinalOmenScreen.tsx
│   │   ├── ui/
│   │   │   ├── Card.tsx
│   │   │   ├── CardGrid.tsx
│   │   │   ├── Scorecard.tsx
│   │   │   ├── PersonaSnapshot.tsx
│   │   │   ├── BreathingFog.tsx
│   │   │   ├── PhaseIndicator.tsx
│   │   │   ├── LoadingIndicator.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   └── effects/
│   │       ├── FlashEffect.tsx
│   │       ├── SparkTrail.tsx
│   │       ├── MirrorCracks.tsx
│   │       └── WitchSilhouette.tsx
│   │
│   ├── services/
│   │   ├── api.service.ts          # Backend API client
│   │   ├── audio.service.ts        # Audio system management
│   │   ├── tts.service.ts          # ElevenLabs TTS integration
│   │   ├── classification.service.ts # Question classification
│   │   └── storage.service.ts      # Local storage management
│   │
│   ├── stores/
│   │   ├── sessionStore.ts         # Session state (Zustand)
│   │   ├── uiStore.ts              # UI state (Zustand)
│   │   └── audioStore.ts           # Audio state (Zustand)
│   │
│   ├── hooks/
│   │   ├── useSession.ts           # Session management hook
│   │   ├── useAudio.ts             # Audio playback hook
│   │   ├── useCardSelection.ts     # Card selection logic hook
│   │   └── useSessionRestore.ts    # Session restoration hook
│   │
│   ├── types/
│   │   ├── session.types.ts        # Session-related types
│   │   ├── api.types.ts            # API request/response types
│   │   ├── audio.types.ts          # Audio-related types
│   │   └── resources.types.ts      # Resource manifest types
│   │
│   ├── utils/
│   │   ├── retry.ts                # Retry logic with backoff
│   │   ├── audio-ducking.ts        # Audio ducking calculations
│   │   ├── resource-loader.ts      # Asset preloading
│   │   └── screen-router.ts        # Screen navigation logic
│   │
│   ├── config/
│   │   ├── api.config.ts           # API endpoints and config
│   │   ├── audio.config.ts         # Audio system config
│   │   └── env.config.ts           # Environment variables
│   │
│   ├── App.tsx                     # Main app component
│   ├── main.tsx                    # Entry point
│   └── vite-env.d.ts               # Vite type definitions
│
├── tests/
│   ├── unit/
│   │   ├── components/
│   │   ├── services/
│   │   └── utils/
│   ├── integration/
│   │   ├── flows/
│   │   └── api/
│   ├── e2e/
│   │   └── ritual-flow.spec.ts
│   └── property/
│       └── correctness.spec.ts     # Property-based tests
│
├── .env.example                    # Environment variables template
├── .env.local                      # Local environment variables
├── firebase.json                   # Firebase Hosting config
├── .firebaserc                     # Firebase project config
├── vite.config.ts                  # Vite configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Dependencies
└── README.md                       # Frontend documentation
```

### Key Implementation Patterns

#### Screen State Machine

```typescript
type ScreenId = 
  | "splash"
  | "mirror_round"
  | "transition"
  | "interpretation"
  | "final_omen";

interface ScreenTransition {
  from: ScreenId;
  to: ScreenId;
  condition: () => boolean;
}

const screenTransitions: ScreenTransition[] = [
  {
    from: "splash",
    to: "mirror_round",
    condition: () => sessionStore.sessionId !== null
  },
  {
    from: "mirror_round",
    to: "transition",
    condition: () => sessionStore.currentRound?.phase === "complete"
  },
  {
    from: "transition",
    to: "mirror_round",
    condition: () => !sessionStore.isAllRoundsComplete
  },
  {
    from: "transition",
    to: "interpretation",
    condition: () => sessionStore.isAllRoundsComplete
  },
  {
    from: "interpretation",
    to: "final_omen",
    condition: () => uiStore.isFreeChatUnlocked
  }
];
```

#### Audio Channel Management

```typescript
class AudioEngine {
  private channels: Map<string, Howl[]> = new Map();
  private bgmChannel: Howl | null = null;
  private voiceChannel: Howl | null = null;
  private isDucking: boolean = false;

  playBgm(trackId: string, loop: boolean = true): void {
    if (this.bgmChannel) {
      this.crossfadeBgm(trackId);
    } else {
      this.bgmChannel = new Howl({
        src: [this.getTrackPath(trackId)],
        loop,
        volume: 0.4
      });
      this.bgmChannel.play();
    }
  }

  playVoice(clipPath: string, onComplete?: () => void): void {
    this.setDucking(true);
    this.voiceChannel = new Howl({
      src: [clipPath],
      volume: 0.9,
      onend: () => {
        this.setDucking(false);
        onComplete?.();
      }
    });
    this.voiceChannel.play();
  }

  private setDucking(enabled: boolean): void {
    if (this.bgmChannel && enabled !== this.isDucking) {
      const targetVolume = enabled ? 0.4 * 0.5 : 0.4; // -6dB ≈ 0.5x
      this.bgmChannel.fade(this.bgmChannel.volume(), targetVolume, 300);
      this.isDucking = enabled;
    }
  }
}
```

#### Card Selection State Management

```typescript
interface CardSelectionState {
  phase: "fear" | "closer";
  fearSelections: string[];
  closerSelections: string[];
  lockedCards: string[];
}

function handleCardClick(cardId: string, state: CardSelectionState): CardSelectionState {
  if (state.lockedCards.includes(cardId)) {
    return state; // Card is locked, no action
  }

  if (state.phase === "fear") {
    if (state.fearSelections.length >= 2) {
      return state; // Already have 2 fear selections
    }
    const newFearSelections = [...state.fearSelections, cardId];
    const newPhase = newFearSelections.length === 2 ? "closer" : "fear";
    return {
      ...state,
      fearSelections: newFearSelections,
      phase: newPhase,
      lockedCards: [...state.lockedCards, cardId]
    };
  } else {
    if (state.closerSelections.length >= 2) {
      return state; // Already have 2 closer selections
    }
    const newCloserSelections = [...state.closerSelections, cardId];
    const allLocked = newCloserSelections.length === 2;
    return {
      ...state,
      closerSelections: newCloserSelections,
      lockedCards: allLocked 
        ? [...state.lockedCards, cardId, ...state.fearSelections, ...state.closerSelections]
        : [...state.lockedCards, cardId]
    };
  }
}
```

#### TTS Integration with Speed Control

```typescript
class TtsService {
  private apiKey: string;
  private voiceId: string = "gDGuF903tCRiC8o1Cwpi";
  private model: string = "eleven_multilingual_v3";

  async synthesize(text: string, speedMultiplier: number = 1.0): Promise<AudioBuffer> {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": this.apiKey
        },
        body: JSON.stringify({
          text,
          model_id: this.model,
          voice_settings: {
            stability: 0.4,
            similarity_boost: 0.8,
            style: 0.0,
            use_speaker_boost: true
          }
        })
      }
    );

    const audioBlob = await response.blob();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioContext = new AudioContext();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    // Apply speed adjustment if needed
    if (speedMultiplier !== 1.0) {
      return this.adjustSpeed(audioBuffer, speedMultiplier);
    }

    return audioBuffer;
  }

  private adjustSpeed(buffer: AudioBuffer, rate: number): AudioBuffer {
    // Use Web Audio API to adjust playback rate
    // This is a simplified version; actual implementation would use
    // OfflineAudioContext for proper speed adjustment
    const audioContext = new AudioContext();
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    return buffer; // Return adjusted buffer
  }
}
```

#### Classification Service Integration

```typescript
class ClassificationService {
  private apiUrl: string;

  async classify(question: string): Promise<Classification> {
    try {
      const response = await fetch(`${this.apiUrl}/classify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question })
      });

      const data = await response.json();
      return data.classification as Classification;
    } catch (error) {
      console.error("Classification failed:", error);
      // Default to "relevant" with warning
      console.warn("Defaulting to 'relevant' classification due to error");
      return "relevant";
    }
  }
}
```

### Performance Optimizations

1. **Asset Preloading**
   - Preload critical audio files (entrance voice, first round BGM)
   - Lazy load card images as needed
   - Use image sprites for visual effects

2. **Animation Performance**
   - Use CSS transforms (translate, scale) instead of position properties
   - Use `will-change` CSS property for animated elements
   - Debounce card hover events to reduce whisper spam

3. **State Updates**
   - Batch state updates to minimize re-renders
   - Use React.memo for expensive components
   - Memoize computed values (e.g., locked card list)

4. **Audio Optimization**
   - Use audio sprites for short SFX
   - Limit concurrent audio streams
   - Unload unused audio buffers

5. **Bundle Optimization**
   - Code splitting by screen
   - Tree shaking unused dependencies
   - Compress assets (images, audio)

### Security Considerations

1. **API Communication**
   - Use HTTPS only
   - Validate all API responses
   - Sanitize user input before sending to backend

2. **Environment Variables**
   - Store backend URL in environment config
   - Never commit API keys to repository
   - Use Firebase environment config for deployment

3. **Content Security**
   - Implement Content Security Policy (CSP) headers
   - Sanitize any user-generated content
   - Validate classification responses

4. **Session Security**
   - Use secure session IDs from backend
   - Clear sensitive data on session end
   - Implement session timeout

### Deployment Strategy

**Development**
```bash
npm run dev
# Runs Vite dev server on localhost:5173
# Hot module replacement enabled
# Backend URL: http://localhost:8080
```

**Staging**
```bash
npm run build
firebase deploy --only hosting:staging
# Builds optimized production bundle
# Deploys to Firebase Hosting staging channel
# Backend URL: staging Cloud Run URL
```

**Production**
```bash
npm run build
firebase deploy --only hosting:production
# Builds optimized production bundle
# Deploys to Firebase Hosting production
# Backend URL: production Cloud Run URL
```

**Environment Configuration**
```typescript
// .env.local (development)
VITE_BACKEND_URL=http://localhost:8080
VITE_ELEVENLABS_API_KEY=your_key_here

// .env.staging
VITE_BACKEND_URL=https://yoru-majo-backend-staging-xxx.run.app
VITE_ELEVENLABS_API_KEY=your_key_here

// .env.production
VITE_BACKEND_URL=https://yoru-majo-backend-xxx.run.app
VITE_ELEVENLABS_API_KEY=your_key_here
```

### Monitoring and Debugging

**Logging Strategy**
- Log all API calls (request/response)
- Log audio events (play, stop, error)
- Log screen transitions
- Log classification results
- Log errors with stack traces

**Analytics Events**
- Session start (mode)
- Round completion
- Analysis viewed
- Omen generated (classification route)
- Session completion
- Errors encountered

**Debug Tools**
- React DevTools for component inspection
- Redux DevTools for state inspection (if using Redux)
- Network tab for API monitoring
- Console for audio event logging

### Accessibility

1. **Keyboard Navigation**
   - Tab through interactive elements
   - Enter/Space to select cards
   - Escape to close modals

2. **Screen Reader Support**
   - ARIA labels for all interactive elements
   - ARIA live regions for dynamic content
   - Semantic HTML structure

3. **Visual Accessibility**
   - High contrast mode support
   - Minimum 4.5:1 contrast ratio for text
   - Focus indicators for keyboard navigation
   - Reduced motion mode for animations

4. **Audio Accessibility**
   - Text alternatives for all audio content
   - Captions for voice clips (optional)
   - Volume controls

## Summary

The Yoru Majo frontend is a sophisticated React + TypeScript application that orchestrates an immersive horror-themed personality ritual. The design emphasizes:

1. **Strict adherence to existing specs** - All behavior matches the JSON specs exactly
2. **Backend as source of truth** - Frontend is a thin client that delegates all logic to the backend
3. **Immersive audio-visual experience** - Seamless integration of multi-channel audio, animations, and effects
4. **Safety-first approach** - Proper handling of all 4 classification routes with appropriate responses
5. **Performance and reliability** - 60fps animations, retry logic, error recovery, session persistence

The architecture uses modern React patterns (hooks, context, Zustand), a robust audio system (Howler.js + Web Audio API), and comprehensive error handling to deliver a polished user experience that feels both technically solid and atmospherically compelling.

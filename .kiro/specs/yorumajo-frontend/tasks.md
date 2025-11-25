# Implementation Plan

## Overview

This implementation plan breaks down the Yoru Majo frontend development into discrete, manageable tasks. Each task builds incrementally on previous work, with checkpoints to ensure tests pass and the system remains stable.

---

## Tasks

- [x] 1. Set up project structure and core infrastructure
  - Initialize Vite + React + TypeScript project
  - Configure TypeScript with strict mode
  - Set up directory structure (components, services, stores, hooks, types, utils, config)
  - Install core dependencies: React, Zustand, Howler.js, Axios
  - Configure environment variables (.env.example, .env.local)
  - Set up Vitest for testing
  - Create basic App.tsx shell
  - _Requirements: 9.4_

- [x] 2. Implement type definitions and data models
  - Create session.types.ts with SessionState, RoundData interfaces
  - Create api.types.ts with all API request/response types
  - Create audio.types.ts with audio-related types
  - Create resources.types.ts for resource manifest
  - _Requirements: All (foundational)_

- [x] 3. Implement API service
  - [x] 3.1 Create api.service.ts with base HTTP client
    - Configure Axios with base URL from environment
    - Implement request/response interceptors
    - _Requirements: 8.1_

  - [x] 3.2 Implement session endpoints
    - startSession(mode)
    - getSession(sessionId)
    - _Requirements: 1.2, 1.3_

  - [x] 3.3 Implement round endpoints
    - startRound(sessionId, roundIndex)
    - selectFearCard(sessionId, roundIndex, cardId)
    - selectCloserCard(sessionId, roundIndex, cardId)
    - completeRound(sessionId, roundIndex)
    - _Requirements: 2.3, 2.5_

  - [x] 3.4 Implement analysis and omen endpoints
    - completeTest(sessionId)
    - submitFreeQuestion(sessionId, question, classification)
    - _Requirements: 4.1, 5.3_

  - [x] 3.5 Implement retry logic with exponential backoff
    - Create retry utility function
    - Wrap all API calls with retry logic (max 2 retries)
    - _Requirements: 8.2_

  - [ ]* 3.6 Write property test for API retry logic
    - **Property 36: Failed API calls retry with backoff**
    - **Validates: Requirements 8.2**

  - [x] 3.7 Implement error handling and parsing
    - Parse backend error responses
    - Map error codes to user-friendly messages
    - _Requirements: 8.3, 8.5_

  - [x] 3.8 Write property test for error handling
    - **Property 37: Persistent API failures show error**
    - **Property 39: Backend errors are parsed and displayed**
    - **Validates: Requirements 8.3, 8.5**

- [x] 4. Implement state management stores
  - [x] 4.1 Create sessionStore with Zustand
    - Store sessionId, mode, currentRoundIndex, rounds, vectorScores
    - Store analysis result, omenText
    - Actions: setSession, updateRound, setAnalysis, setOmen
    - _Requirements: 8.4_

  - [x] 4.2 Create uiStore with Zustand
    - Store currentScreen, isLoading, error, currentPhase
    - Store selectedCards, lockedCards, isFreeChatUnlocked
    - Actions: navigateToScreen, setLoading, setError, updateCardState
    - _Requirements: 1.4, 2.4, 2.6, 4.7_

  - [x] 4.3 Create audioStore with Zustand
    - Store isBgmPlaying, isVoicePlaying, currentBgmTrack, audioInitialized
    - Actions: setBgmPlaying, setVoicePlaying, setAudioInitialized
    - _Requirements: 6.1_

  - [x] 4.4 Write unit tests for stores
    - Test sessionStore actions update state correctly
    - Test uiStore screen transitions
    - Test audioStore playback state tracking
    - _Requirements: 8.4_

- [x] 5. Implement audio system
  - [x] 5.1 Create audio.service.ts with Howler.js integration
    - Initialize audio engine with 4 channels (BGM, voice, SFX, whispers)
    - Implement channel management
    - _Requirements: 6.1_

  - [x] 5.2 Implement BGM playback
    - playBgm(trackId, loop)
    - stopBgm()
    - crossfadeBgm(newTrackId, durationMs)
    - _Requirements: 6.2_

  - [x] 5.3 Write property test for BGM looping and crossfading
    - **Property 27: BGM loops and crossfades**
    - **Validates: Requirements 6.2**

  - [x] 5.4 Implement voice playback with ducking
    - playVoice(clipPath, onComplete)
    - stopVoice()
    - Implement BGM ducking by 6dB when voice plays
    - _Requirements: 6.3_

  - [x] 5.5 Write property test for voice ducking
    - **Property 28: Voice playback ducks BGM**
    - **Validates: Requirements 6.3**

  - [x] 5.6 Implement SFX playback with concurrency limiting
    - playSfx(sfxId)
    - Limit to 4 concurrent SFX
    - _Requirements: 6.4_

  - [x] 5.7 Write property test for SFX concurrency
    - **Property 29: SFX concurrency is limited**
    - **Validates: Requirements 6.4**

  - [x] 5.8 Implement whisper playback with cooldown
    - playWhisper(whisperId)
    - Apply 600ms cooldown between whispers
    - _Requirements: 6.5_

  - [x] 5.9 Write property test for whisper cooldown
    - **Property 30: Whispers have cooldown**
    - **Validates: Requirements 6.5**

  - [x] 5.10 Implement resource loading
    - loadResources(manifest)
    - Preload critical audio files
    - Show loading progress
    - _Requirements: 6.6, 11.3_

  - [x] 5.11 Write property test for audio preloading
    - **Property 43: Audio preloading shows progress**
    - **Validates: Requirements 11.3**

- [x] 6. Implement TTS service
  - [x] 6.1 Create tts.service.ts with ElevenLabs integration
    - Configure API key from environment
    - Implement synthesize(text, speedMultiplier) method
    - _Requirements: 4.6_

  - [x] 6.2 Implement speed adjustment for persona snapshot
    - Apply 1.3-1.4× speed multiplier
    - Use Web Audio API for playback rate adjustment
    - _Requirements: 4.6_

  - [x] 6.3 Write property test for TTS speed adjustment
    - **Property 18: Persona snapshot is synthesized at correct speed**
    - **Validates: Requirements 4.6**

  - [x] 6.4 Implement error handling and fallback
    - Catch TTS synthesis failures
    - Fallback to text-only display
    - _Requirements: Error Handling_

- [x] 7. Implement classification service
  - [x] 7.1 Create classification.service.ts
    - Implement classify(question) method
    - Return one of 4 classifications: relevant, irrelevant_statement, inappropriate_query, harmful_query
    - _Requirements: 5.3_

  - [x] 7.2 Write property test for classification
    - **Property 20: Question submission triggers classification**
    - **Validates: Requirements 5.3**

  - [x] 7.3 Implement error handling
    - Default to "relevant" on classification failure
    - Log warning
    - _Requirements: Error Handling_

- [x] 8. Implement storage service for session persistence
  - [x] 8.1 Create storage.service.ts
    - saveSessionId(sessionId)
    - getSessionId()
    - clearSessionId()
    - _Requirements: 12.1, 12.5_

  - [x] 8.2 Write property test for session persistence
    - **Property 45: Session start persists to storage**
    - **Property 49: Session completion clears storage**
    - **Validates: Requirements 12.1, 12.5**

  - [x] 8.3 Implement session restoration logic
    - Attempt to restore session on app load
    - Handle restoration success and failure
    - _Requirements: 12.2, 12.3, 12.4_

  - [x] 8.4 Write property test for session restoration
    - **Property 46: Page refresh attempts restoration**
    - **Property 47: Successful restoration resumes session**
    - **Property 48: Failed restoration clears storage**
    - **Validates: Requirements 12.2, 12.3, 12.4**

- [x] 9. Checkpoint - Ensure all services and stores are working
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Implement UI components
  - [x] 10.1 Create Card component
    - Render card image from cardId
    - Implement hover state (scale, jitter)
    - Implement selected state (flip animation, flash effect)
    - Implement locked state (darken, desaturate, non-interactive)
    - _Requirements: 2.2, 2.7, 2.8_

  - [x] 10.2 Write property test for card states
    - **Property 4: Card hover triggers effects**
    - **Property 9: Card selection plays appropriate effects**
    - **Property 10: Locked cards are non-interactive**
    - **Validates: Requirements 2.2, 2.7, 2.8**

  - [x] 10.3 Create CardGrid component
    - Render 4×2 grid of Card components
    - Pass hover and click handlers
    - Handle responsive layout
    - _Requirements: 2.1, 10.1, 10.2, 10.3_

  - [x] 10.4 Create PhaseIndicator component
    - Display "FEAR" or "CLOSER" badge
    - Apply appropriate styling based on phase
    - _Requirements: 2.4_

  - [x] 10.5 Create BreathingFog component
    - Render animated fog overlay
    - Cycle opacity between 0.1 and 0.35
    - Configurable cycle duration (6-10 seconds)
    - _Requirements: 7.1_

  - [x] 10.6 Create visual effect components
    - FlashEffect (flash_center, flash_ring, flash_blast)
    - SparkTrail (spark_trail, spark_trail_reverse)
    - MirrorCracks (animated cracks overlay)
    - WitchSilhouette (occasional flash in deep mode)
    - _Requirements: 7.2, 7.3, 7.4, 7.5, 7.6_

  - [x] 10.7 Write property tests for visual effects
    - **Property 31: Fear selection plays correct effects**
    - **Property 32: Closer selection plays correct effects**
    - **Property 33: Omen display animates cracks**
    - **Property 34: Deep mode shows witch silhouette**
    - **Validates: Requirements 7.2, 7.3, 7.5, 7.6**

  - [x] 10.8 Create Scorecard component
    - Render bar chart of F1-F8 factor scores
    - Display factor labels
    - Highlight dominant/rejected factors
    - _Requirements: 4.3_

  - [x] 10.9 Write property test for scorecard
    - **Property 15: Factor scores are fully rendered**
    - **Validates: Requirements 4.3**

  - [x] 10.10 Create PersonaSnapshot component
    - Display snapshot title (large text)
    - Display snapshot paragraph (medium text)
    - Apply card-style visual treatment
    - _Requirements: 4.4_

  - [x] 10.11 Write property test for persona snapshot
    - **Property 16: Persona snapshot shows both title and text**
    - **Validates: Requirements 4.4**

  - [x] 10.12 Create LoadingIndicator component
    - Display loading spinner or message
    - Support different loading states (initializing, API call, audio loading, omen generating)
    - _Requirements: 11.1, 11.2, 11.5_

  - [x] 10.13 Create ErrorBoundary component
    - Catch React errors
    - Display user-friendly error message
    - Log errors for debugging
    - _Requirements: 8.3_

- [x] 11. Implement SplashScreen
  - [x] 11.1 Create SplashScreen component
    - Display title and mode selection buttons
    - Handle mode selection (Normal / Deep)
    - Call API to start session
    - Navigate to mirror round on success
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 11.2 Write property tests for mode selection
    - **Property 1: Mode selection triggers correct API call**
    - **Property 2: Mode selection transitions to mirror round**
    - **Validates: Requirements 1.2, 1.3, 1.4**

  - [x] 11.3 Implement audio playback on splash screen
    - Play BGM from menu pool
    - Play random entrance voice clip
    - _Requirements: 1.5_

  - [x] 11.4 Write property test for splash audio
    - **Property 3: Splash screen plays audio on load**
    - **Validates: Requirements 1.5**

- [x] 12. Implement MirrorRoundScreen
  - [x] 12.1 Create MirrorRoundScreen component
    - Render CardGrid with 8 cards
    - Display PhaseIndicator
    - Render BreathingFog overlay
    - Handle card hover and selection
    - _Requirements: 2.1, 2.2, 2.3, 2.5_

  - [x] 12.2 Implement card selection logic
    - Track fear and closer selections
    - Transition from fear to closer phase after 2 fear selections
    - Lock all cards after 2 closer selections
    - Call API for each selection
    - _Requirements: 2.3, 2.4, 2.5, 2.6_

  - [x] 12.3 Write property tests for card selection
    - **Property 5: Card selection in fear phase updates state and calls API**
    - **Property 6: Two fear selections trigger phase transition**
    - **Property 7: Card selection in closer phase updates state and calls API**
    - **Property 8: Two closer selections lock cards and complete round**
    - **Validates: Requirements 2.3, 2.4, 2.5, 2.6**

  - [x] 12.3 Implement round completion
    - Call API to complete round
    - Update vector scores
    - Check if final round
    - Navigate to transition screen
    - _Requirements: 2.6, 3.1_

  - [x] 12.4 Implement audio for mirror round
    - Play round intro voice based on mode
    - Play fear/closer phase voice prompts
    - Play card selection SFX
    - Play whispers on card hover
    - _Requirements: 2.2, 2.7, 3.4_

  - [x] 12.5 Write property tests for round audio
    - **Property 11: Transition plays audio**
    - **Property 13: Round intro voice matches mode**
    - **Validates: Requirements 3.2, 3.4**

- [x] 13. Implement TransitionScreen
  - [x] 13.1 Create TransitionScreen component
    - Play frost + blackout animation
    - Play transition SFX
    - Call onComplete callback after animation
    - _Requirements: 3.1, 3.2_

  - [x] 13.2 Implement transition logic
    - Check if more rounds remain
    - Navigate to next round or interpretation screen
    - Load next round's cards
    - Reset phase to fear
    - _Requirements: 3.3_

  - [x] 13.3 Write property test for transition
    - **Property 12: Transition loads next round**
    - **Validates: Requirements 3.3**

- [x] 14. Implement InterpretationScreen
  - [x] 14.1 Create InterpretationScreen component
    - Render Scorecard with vector scores
    - Render PersonaSnapshot with title and text
    - Display deeper reading (paragraphs + ritual hint)
    - Display "Ask the mirror" button (initially locked)
    - _Requirements: 4.2, 4.3, 4.4_

  - [x] 14.2 Implement analysis trigger
    - Call API to complete test after final round
    - Store analysis result in sessionStore
    - Navigate to interpretation screen
    - _Requirements: 4.1_

  - [x] 14.3 Write property test for analysis trigger
    - **Property 14: All rounds complete triggers analysis**
    - **Validates: Requirements 4.1**

  - [x] 14.3 Implement audio for interpretation screen
    - Play interpret intro voice based on mode
    - Synthesize persona snapshot text via TTS at 1.35× speed
    - Play persona snapshot voice
    - Unlock "Ask the mirror" button after voice finishes
    - _Requirements: 4.5, 4.6, 4.7_

  - [x] 14.4 Write property tests for interpretation audio
    - **Property 17: Interpretation screen plays intro voice**
    - **Property 18: Persona snapshot is synthesized at correct speed**
    - **Property 19: Snapshot completion unlocks free chat**
    - **Validates: Requirements 4.5, 4.6, 4.7**

- [x] 15. Implement FinalOmenScreen
  - [x] 15.1 Create FinalOmenScreen component
    - Display question input field
    - Handle question submission
    - Display response text
    - Render MirrorCracks overlay for omen route
    - _Requirements: 5.1, 5.2_

  - [x] 15.2 Implement classification routing
    - Call classification service on question submit
    - Route based on classification result
    - _Requirements: 5.3_

  - [x] 15.3 Write property test for classification routing
    - **Property 20: Question submission triggers classification**
    - **Validates: Requirements 5.3**

  - [x] 15.3 Implement omen route (relevant)
    - Call backend omen endpoint
    - Display omen text
    - Animate mirror cracks
    - Synthesize and play omen voice
    - _Requirements: 5.4, 5.8, 5.9_

  - [x] 15.4 Write property test for omen route
    - **Property 21: Relevant classification triggers omen generation**
    - **Property 25: Omen route animates cracks**
    - **Validates: Requirements 5.4, 5.8**

  - [x] 15.4 Implement irrelevant route
    - Display cold rejection message
    - Synthesize and play rejection voice
    - _Requirements: 5.5, 5.9_

  - [x] 15.5 Write property test for irrelevant route
    - **Property 22: Irrelevant classification displays rejection**
    - **Validates: Requirements 5.5**

  - [x] 15.5 Implement inappropriate route
    - Display strict refusal message
    - Synthesize and play refusal voice
    - _Requirements: 5.6, 5.9_

  - [x] 15.6 Write property test for inappropriate route
    - **Property 23: Inappropriate classification displays refusal**
    - **Validates: Requirements 5.6**

  - [x] 15.6 Implement harmful route (crisis support)
    - Display neutral crisis support message
    - Do NOT play witch voice
    - _Requirements: 5.7, 5.9_

  - [x] 15.7 Write property test for harmful route
    - **Property 24: Harmful classification displays crisis support**
    - **Property 26: Response routes play appropriate voice**
    - **Validates: Requirements 5.7, 5.9**

- [x] 16. Checkpoint - Ensure all screens are working
  - Ensure all tests pass, ask the user if questions arise.

- [x] 17. Implement screen navigation and routing
  - [x] 17.1 Create screen router utility
    - Implement screen state machine
    - Handle screen transitions based on conditions
    - _Requirements: 1.4, 3.3, 4.1, 5.1_

  - [x] 17.2 Integrate screen router with App component
    - Render current screen based on uiStore.currentScreen
    - Pass appropriate props to each screen
    - _Requirements: All screens_

  - [x] 17.3 Implement session restoration on app load
    - Check local storage for session ID
    - Attempt to restore session from backend
    - Resume from current round or return to splash
    - _Requirements: 12.2, 12.3, 12.4_

  - [x] 17.4 Write property tests for session restoration
    - **Property 46: Page refresh attempts restoration**
    - **Property 47: Successful restoration resumes session**
    - **Property 48: Failed restoration clears storage**
    - **Validates: Requirements 12.2, 12.3, 12.4**

- [-] 18. Implement responsive design
  - [x] 18.1 Add responsive styles for desktop (≥1024px)
    - Full mirror layout with optimal card sizing
    - _Requirements: 10.1_

  - [x] 18.2 Add responsive styles for tablet (768-1023px)
    - Adjust card grid to maintain readability
    - _Requirements: 10.2_

  - [x] 18.3 Add responsive styles for mobile (<768px)
    - Stack cards vertically or use 2×4 grid
    - _Requirements: 10.3_

  - [x] 18.4 Implement orientation change handling
    - Re-layout components on orientation change
    - _Requirements: 10.4_

  - [x] 18.5 Write property test for orientation changes
    - **Property 40: Orientation changes trigger re-layout**
    - **Validates: Requirements 10.4**

  - [x] 18.5 Implement touch input handling
    - Adjust hover interactions for tap gestures
    - _Requirements: 10.5_

  - [x] 18.6 Write property test for touch input
    - **Property 41: Touch input adjusts interactions**
    - **Validates: Requirements 10.5**

- [x] 19. Implement loading states and error handling
  - [x] 19.1 Add loading indicators for API calls
    - Show subtle loading state during API calls
    - _Requirements: 11.2_

  - [x] 19.2 Write property test for loading states
    - **Property 42: API calls show loading state**
    - **Validates: Requirements 11.2**

  - [x] 19.2 Add voice playback indicator
    - Show visual indicator when witch is speaking
    - _Requirements: 11.4_

  - [x] 19.3 Write property test for voice indicator
    - **Property 44: Voice playback shows indicator**
    - **Validates: Requirements 11.4**

  - [x] 19.3 Implement error display
    - Show user-friendly error messages
    - Handle network errors, backend errors, audio errors
    - _Requirements: 8.3, 8.5_

  - [x] 19.4 Write property tests for error handling
    - **Property 37: Persistent API failures show error**
    - **Property 39: Backend errors are parsed and displayed**
    - **Validates: Requirements 8.3, 8.5**

- [x] 20. Implement resource loading and preloading
  - [x] 20.1 Load resources manifest
    - Fetch resources.json from public folder
    - Parse manifest into typed structure
    - _Requirements: 6.6_

  - [x] 20.2 Preload critical assets
    - Preload entrance voice clips
    - Preload first round BGM
    - Preload card images for first round
    - Show loading progress
    - _Requirements: 11.3_

  - [x] 20.3 Write property test for asset preloading
    - **Property 43: Audio preloading shows progress**
    - **Validates: Requirements 11.3**

- [x] 21. Implement Firebase Hosting deployment
  - [x] 21.1 Configure Firebase Hosting
    - Create firebase.json with hosting config
    - Set up .firebaserc with project ID
    - Configure build output directory
    - _Requirements: 9.3_

  - [x] 21.2 Create deployment scripts
    - Add build script to package.json
    - Add deploy script for staging and production
    - _Requirements: 9.1, 9.2_

  - [x] 21.3 Configure environment variables
    - Set up .env.local for development
    - Set up .env.staging for staging
    - Set up .env.production for production
    - _Requirements: 9.4_

- [x] 22. Final checkpoint - End-to-end testing
  - Ensure all tests pass, ask the user if questions arise.

- [x] 23. Write integration tests
  - Test complete normal mode flow (splash → 3 rounds → analysis → omen)
  - Test complete deep mode flow (splash → 6 rounds → analysis → omen)
  - Test all 4 classification routes
  - Test session restoration
  - _Requirements: All_

- [x] 24. Write end-to-end tests
  - Test full user journey from start to finish
  - Test responsive behavior on different screen sizes
  - Test error scenarios
  - _Requirements: All_

- [x] 25. Polish and optimization
  - [x] 25.1 Optimize animations for 60fps
    - Use CSS transforms instead of position properties
    - Add will-change hints
    - Debounce card hover events
    - _Requirements: Performance_

  - [x] 25.2 Optimize bundle size
    - Code splitting by screen
    - Tree shaking
    - Compress assets
    - _Requirements: 9.1_

  - [x] 25.3 Add accessibility features
    - Keyboard navigation
    - ARIA labels
    - Focus indicators
    - High contrast mode support
    - _Requirements: Accessibility_

  - [x] 25.4 Add analytics and logging
    - Log session events
    - Log errors
    - Track user flow
    - _Requirements: Monitoring_

- [x] 26. Documentation
  - [x] 26.1 Write README.md
    - Project overview
    - Setup instructions
    - Development workflow
    - Deployment instructions
    - _Requirements: All_

  - [x] 26.2 Document API integration
    - Backend endpoints used
    - Request/response formats
    - Error handling
    - _Requirements: 8.1-8.5_

  - [x] 26.3 Document audio system
    - Channel configuration
    - Audio resource loading
    - TTS integration
    - _Requirements: 6.1-6.6_

---

## Summary

This implementation plan provides a structured approach to building the Yoru Majo frontend. The plan:

1. **Starts with infrastructure** - Project setup, types, services
2. **Builds core systems** - API, audio, TTS, classification, storage
3. **Implements UI components** - Cards, effects, scorecard, snapshot
4. **Assembles screens** - Splash, mirror round, transition, interpretation, omen
5. **Integrates everything** - Routing, responsive design, error handling
6. **Polishes and deploys** - Optimization, accessibility, Firebase Hosting

Each task is discrete and testable. Checkpoints ensure the system remains stable as complexity grows. Optional test tasks are marked with `*` to allow focusing on core functionality first while maintaining the option for comprehensive testing.

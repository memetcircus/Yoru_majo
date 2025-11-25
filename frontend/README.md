# Yoru Majo - Haunted Mirror Ritual (Frontend)

React + TypeScript frontend for the Yoru Majo haunted mirror personality ritual experience. This immersive horror-themed web application guides users through a Szondi-inspired personality ritual where they select faces across multiple rounds, receive psychological analysis, and engage with a haunted mirror to receive omens about their future.

## Overview

The Yoru Majo frontend is a single-page application that provides:

- **Mode Selection**: Choose between Normal (3 rounds) or Deep (6 rounds) ritual modes
- **Card Selection Ritual**: Select faces you fear and faces you'd let closer across multiple rounds
- **Psychological Analysis**: View your shadow profile with factor scores and persona snapshot
- **Free Witch Chat**: Ask the mirror a question and receive an omen (with safety guardrails)
- **Immersive Audio-Visual Experience**: Atmospheric audio, visual effects, and witch voice synthesis

### Key Features

- Strict adherence to Szondi-inspired psychological framework (8 factors, 48 cards)
- Safety-first design with 4-class question classification (relevant, irrelevant, inappropriate, harmful)
- Multi-channel audio system (BGM, voice, SFX, whispers) with ducking and concurrency control
- ElevenLabs TTS integration for dynamic witch voice synthesis
- Session persistence and restoration
- Responsive design for desktop, tablet, and mobile
- Comprehensive error handling and retry logic

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety with strict mode enabled
- **Vite** - Build tool and dev server
- **Zustand** - State management (sessionStore, uiStore, audioStore)
- **Howler.js** - Audio engine with 4-channel architecture
- **Axios** - HTTP client with retry logic
- **Vitest** - Testing framework
- **fast-check** - Property-based testing library
- **Firebase Hosting** - Deployment platform

## Project Structure

```
src/
├── components/          # React components
│   ├── screens/        # Screen components (Splash, MirrorRound, Transition, Interpretation, FinalOmen)
│   ├── effects/        # Visual effect components (FlashEffect, SparkTrail, MirrorCracks, WitchSilhouette)
│   ├── Card.tsx        # Individual card component with hover/selection states
│   ├── CardGrid.tsx    # 4×2 card grid layout
│   ├── Scorecard.tsx   # Factor score visualization
│   ├── PersonaSnapshot.tsx  # Persona snapshot display
│   ├── BreathingFog.tsx     # Animated fog overlay
│   ├── PhaseIndicator.tsx   # Fear/Closer phase indicator
│   ├── LoadingIndicator.tsx # Loading states
│   ├── ErrorBoundary.tsx    # Error boundary wrapper
│   └── VoiceIndicator.tsx   # Voice playback indicator
├── services/           # Service layer
│   ├── api.service.ts         # Backend API client
│   ├── audio.service.ts       # Audio engine (Howler.js wrapper)
│   ├── tts.service.ts         # ElevenLabs TTS integration
│   ├── classification.service.ts  # Question classification
│   ├── storage.service.ts     # Local storage wrapper
│   └── analytics.service.ts   # Analytics and logging
├── stores/             # Zustand state stores
│   ├── sessionStore.ts  # Session state (rounds, scores, analysis)
│   ├── uiStore.ts       # UI state (screen, loading, errors, card states)
│   └── audioStore.ts    # Audio state (playback tracking)
├── hooks/              # Custom React hooks
│   ├── useAnalysisTrigger.ts      # Analysis trigger logic
│   ├── useInterpretationAudio.ts  # Interpretation screen audio
│   ├── useOrientation.ts          # Orientation change detection
│   ├── useTouchDevice.ts          # Touch device detection
│   └── useTransition.ts           # Transition screen logic
├── types/              # TypeScript type definitions
│   ├── session.types.ts    # Session and round data types
│   ├── api.types.ts        # API request/response types
│   ├── audio.types.ts      # Audio-related types
│   └── resources.types.ts  # Resource manifest types
├── utils/              # Utility functions
│   ├── error-handler.ts    # Error handling utilities
│   ├── retry.ts            # Retry logic with exponential backoff
│   ├── screen-router.ts    # Screen navigation state machine
│   ├── session-restore.ts  # Session restoration logic
│   └── resource-loader.ts  # Resource manifest loading
├── config/             # Configuration
│   └── index.ts        # Environment configuration
├── styles/             # Global styles
│   └── accessibility.css  # Accessibility styles
├── test/               # Test setup
│   └── setup.ts        # Vitest setup
├── App.tsx             # Main application component
└── main.tsx            # Application entry point
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Backend API running (see `backend/README.md`)
- ElevenLabs API key for TTS synthesis

### Installation

1. Clone the repository and navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

### Environment Configuration

Copy `.env.example` to `.env.local` and configure:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Backend API URL (Cloud Run endpoint)
VITE_BACKEND_URL=https://your-backend-url.run.app

# ElevenLabs API key for TTS synthesis
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key

# Optional: Analytics configuration
VITE_ENABLE_ANALYTICS=true
```

**Environment Files:**
- `.env.local` - Local development (not committed)
- `.env.staging` - Staging environment
- `.env.production` - Production environment

### Development

Start the development server:

```bash
npm run dev
```

The app will be available at http://localhost:5173 (Vite default port).

**Development Features:**
- Hot module replacement (HMR)
- TypeScript type checking
- Source maps for debugging
- Console logging enabled

### Build

Build the app for production:

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder with:
- Minified JavaScript and CSS
- Tree-shaking for smaller bundle size
- Asset optimization and compression
- Source maps (optional)

Preview the production build locally:

```bash
npm run preview
```

### Testing

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run tests with coverage:

```bash
npm run test:coverage
```

**Test Types:**
- **Unit Tests**: Test individual components and services
- **Integration Tests**: Test component interactions and flows
- **Property-Based Tests**: Test universal properties with fast-check (100+ iterations)
- **End-to-End Tests**: Test complete user journeys

**Test Files:**
- `*.test.tsx` - Component tests
- `*.test.ts` - Service and utility tests
- `*.integration.test.tsx` - Integration tests
- `*.e2e.test.tsx` - End-to-end tests

### Code Quality

Run TypeScript type checking:

```bash
npm run type-check
```

Run linting:

```bash
npm run lint
```

Format code:

```bash
npm run format
```

## Development Workflow

### Adding a New Screen

1. Create screen component in `src/components/screens/`
2. Add screen ID to `uiStore.ts`
3. Update screen router in `src/utils/screen-router.ts`
4. Add navigation logic in `App.tsx`
5. Write tests in `*.test.tsx`

### Adding a New Service

1. Create service file in `src/services/`
2. Define service interface
3. Implement service methods
4. Add error handling and retry logic
5. Export from `src/services/index.ts`
6. Write unit tests

### Adding Audio Resources

1. Add audio files to `public/assets/audio/`
2. Update `public/assets/yorumajo_resources.json` manifest
3. Reference in `audio.service.ts` using resource IDs
4. Test audio playback in relevant screens

### State Management

The app uses three Zustand stores:

**sessionStore** - Game state
- Session ID, mode, rounds
- Vector scores, analysis results
- Omen text

**uiStore** - UI state
- Current screen, loading, errors
- Card selection state
- Phase tracking

**audioStore** - Audio state
- Playback tracking
- Audio initialization status

Access stores in components:

```typescript
import { useSessionStore } from '@/stores/sessionStore';

const MyComponent = () => {
  const sessionId = useSessionStore(state => state.sessionId);
  const setSession = useSessionStore(state => state.setSession);
  // ...
};
```

## Deployment

### Firebase Hosting

The frontend is deployed to Firebase Hosting. See `DEPLOYMENT.md` for detailed instructions.

**Quick Deploy:**

1. Build the production bundle:

```bash
npm run build
```

2. Deploy to Firebase:

```bash
firebase deploy --only hosting
```

**Deployment Environments:**
- **Staging**: `firebase deploy --only hosting:staging`
- **Production**: `firebase deploy --only hosting:production`

### Environment Variables

Set environment variables in Firebase Hosting:

```bash
firebase functions:config:set \
  backend.url="https://your-backend-url.run.app" \
  elevenlabs.api_key="your_key"
```

Or use `.env.production` file (committed to repo, no secrets).

## Architecture

### Screen Flow

```
Splash → MirrorRound → Transition → MirrorRound → ... → Interpretation → FinalOmen
```

**State Machine:**
1. **Splash**: Mode selection
2. **MirrorRound**: Card selection (fear → closer phases)
3. **Transition**: Between rounds
4. **Interpretation**: Analysis results, scorecard, persona snapshot
5. **FinalOmen**: Free witch chat with safety routing

### Audio System

4-channel audio architecture:

1. **BGM Channel**: Background music with looping and crossfading
2. **Voice Channel**: Witch voice with BGM ducking (-6dB)
3. **SFX Channel**: Sound effects (max 4 concurrent)
4. **Whisper Channel**: Card hover whispers (600ms cooldown)

See `docs/API_INTEGRATION.md` for audio service details.

### API Integration

The frontend communicates with the FastAPI backend via REST endpoints:

- Session management (start, get)
- Round operations (start, select cards, complete)
- Analysis (complete test)
- Omen generation (submit question)

See `docs/API_INTEGRATION.md` for complete API documentation.

### Safety System

4-class question classification:

1. **relevant**: Full omen generation
2. **irrelevant_statement**: Cold rejection from witch
3. **inappropriate_query**: Strict refusal from witch
4. **harmful_query**: Crisis support message (no witch voice)

Classification happens before omen generation to ensure safe responses.

## Troubleshooting

### Common Issues

**Audio not playing:**
- Check browser autoplay policies (user interaction required)
- Verify audio files are in `public/assets/audio/`
- Check console for Howler.js errors

**Backend connection failed:**
- Verify `VITE_BACKEND_URL` in `.env.local`
- Check backend is running and accessible
- Check CORS configuration on backend

**TTS synthesis failed:**
- Verify `VITE_ELEVENLABS_API_KEY` is valid
- Check ElevenLabs API quota
- Fallback to text-only display

**Session restoration failed:**
- Check local storage for session ID
- Verify backend session still exists
- Clear local storage and restart

### Debug Mode

Enable debug logging:

```typescript
// In src/config/index.ts
export const DEBUG = true;
```

This enables verbose console logging for:
- API requests/responses
- Audio playback events
- State changes
- Error details

## Documentation

- **Requirements**: `.kiro/specs/yorumajo-frontend/requirements.md`
- **Design**: `.kiro/specs/yorumajo-frontend/design.md`
- **Tasks**: `.kiro/specs/yorumajo-frontend/tasks.md`
- **API Integration**: `docs/API_INTEGRATION.md`
- **Audio System**: `docs/AUDIO_SYSTEM.md`
- **Deployment**: `DEPLOYMENT.md`
- **Project Structure**: `PROJECT_STRUCTURE.md`

## Contributing

This is a hackathon project. For development:

1. Follow the existing code structure
2. Write tests for new features
3. Update documentation
4. Follow TypeScript strict mode
5. Use meaningful commit messages

## License

Private - Hackathon Project

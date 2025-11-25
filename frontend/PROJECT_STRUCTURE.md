# Yoru Majo Frontend - Project Structure

## Overview

This document describes the project structure created for the Yoru Majo frontend application.

## Directory Structure

```
frontend/
├── public/                      # Static assets
│   └── assets/                  # Game assets (audio, cards, images)
│       ├── audio/               # Audio files (BGM, SFX, voice)
│       ├── cards/               # Card images (A1-F8)
│       ├── img/                 # Visual effects and backgrounds
│       └── yorumajo_resources.json  # Resource manifest
│
├── src/                         # Source code
│   ├── api/                     # API-related code (placeholder)
│   ├── components/              # React components (placeholder)
│   ├── config/                  # Application configuration
│   │   ├── index.ts             # Config exports (backend URL, API keys)
│   │   └── index.test.ts        # Config tests
│   ├── hooks/                   # Custom React hooks (placeholder)
│   ├── pages/                   # Page components (placeholder)
│   ├── services/                # Service layer (API, audio, TTS, etc.)
│   ├── stores/                  # Zustand state stores (placeholder)
│   ├── test/                    # Test utilities
│   │   └── setup.ts             # Vitest setup
│   ├── types/                   # TypeScript type definitions (placeholder)
│   ├── utils/                   # Utility functions (placeholder)
│   ├── App.tsx                  # Main application component
│   ├── App.test.tsx             # App component tests
│   ├── main.tsx                 # Application entry point
│   ├── index.css                # Global styles
│   └── resources.json           # Resource manifest (copy)
│
├── .env.example                 # Environment variables template
├── .env.local                   # Local environment variables (gitignored)
├── .gitignore                   # Git ignore rules
├── index.html                   # HTML entry point
├── package.json                 # Dependencies and scripts
├── tsconfig.json                # TypeScript configuration (strict mode)
├── tsconfig.node.json           # TypeScript config for Node files
├── vite.config.ts               # Vite configuration
├── README.md                    # Project documentation
├── SETUP.md                     # Setup instructions
└── PROJECT_STRUCTURE.md         # This file
```

## Configuration Files

### TypeScript Configuration (tsconfig.json)

- **Strict mode enabled**: All strict type checking options are on
- **Additional checks**: noUnusedLocals, noUnusedParameters, noFallthroughCasesInSwitch, noImplicitReturns, noUncheckedIndexedAccess
- **Path aliases**: `@/*` maps to `./src/*`
- **Target**: ES2020 with DOM libraries

### Vite Configuration (vite.config.ts)

- **React plugin**: Configured for React 18
- **Path aliases**: `@` resolves to `./src`
- **Dev server**: Port 3000
- **Build**: Output to `dist` with sourcemaps
- **Test**: Vitest with jsdom environment

### Package.json Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests once
- `npm run test:watch` - Run tests in watch mode

## Dependencies

### Core Dependencies

- **react** (^18.2.0) - UI framework
- **react-dom** (^18.2.0) - React DOM renderer
- **zustand** (^4.4.7) - State management
- **howler** (^2.2.4) - Audio engine
- **axios** (^1.6.2) - HTTP client

### Dev Dependencies

- **typescript** (^5.3.3) - Type system
- **vite** (^5.0.8) - Build tool
- **vitest** (^1.1.0) - Testing framework
- **@testing-library/react** (^14.1.2) - React testing utilities
- **@testing-library/jest-dom** (^6.1.5) - DOM matchers
- **jsdom** (^23.0.1) - DOM implementation for tests
- **fast-check** (^3.15.0) - Property-based testing

## Environment Variables

### Required Variables

- `VITE_BACKEND_URL` - Backend API URL (e.g., https://your-backend.run.app)
- `VITE_ELEVENLABS_API_KEY` - ElevenLabs API key for TTS
- `VITE_ENV` - Environment (development/staging/production)

### Configuration

1. Copy `.env.example` to `.env.local`
2. Fill in the required values
3. Never commit `.env.local` to version control

## Next Steps

The following directories are placeholders and will be populated in subsequent tasks:

1. **Task 2**: Implement type definitions in `src/types/`
2. **Task 3**: Implement API service in `src/services/`
3. **Task 4**: Implement state stores in `src/stores/`
4. **Task 5**: Implement audio system in `src/services/`
5. **Task 10**: Implement UI components in `src/components/`
6. **Task 11-15**: Implement screen components in `src/pages/` or `src/components/`

## Testing

### Unit Tests

- Located alongside source files with `.test.ts` or `.test.tsx` extension
- Use Vitest with React Testing Library
- Run with `npm test`

### Property-Based Tests

- Use fast-check library
- Configured to run 100 iterations per property
- Tagged with comments referencing design document properties

### Test Setup

- Global test setup in `src/test/setup.ts`
- Automatic cleanup after each test
- jest-dom matchers available globally

## Build and Deployment

### Development

```bash
npm run dev
```

Starts Vite dev server at http://localhost:3000

### Production Build

```bash
npm run build
```

Outputs optimized bundle to `dist/` directory

### Deployment Target

- **Platform**: Firebase Hosting
- **Configuration**: Will be added in Task 21
- **Environment**: Production environment variables required

## Notes

- All placeholder directories have `index.ts` files to prevent import errors
- TypeScript strict mode is enabled for maximum type safety
- Path aliases (`@/*`) are configured for cleaner imports
- The project follows the design specified in `.kiro/specs/yorumajo-frontend/`

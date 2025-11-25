# API Integration Documentation

This document describes how the Yoru Majo frontend integrates with the backend API, including all endpoints, request/response formats, error handling, and retry logic.

## Overview

The frontend communicates with a FastAPI backend deployed on Google Cloud Run. All communication uses JSON over HTTPS with automatic retry logic for failed requests.

**Base URL**: Configured via `VITE_BACKEND_URL` environment variable

**API Client**: `src/services/api.service.ts`

## Architecture

### API Service Structure

```typescript
// src/services/api.service.ts
class ApiService {
  private client: AxiosInstance;
  
  // Session endpoints
  startSession(mode: "normal" | "deep"): Promise<SessionStartResponse>
  getSession(sessionId: string): Promise<SessionState>
  
  // Round endpoints
  startRound(sessionId: string, roundIndex: number): Promise<RoundStartResponse>
  selectFearCard(sessionId: string, roundIndex: number, cardId: string): Promise<CardSelectResponse>
  selectCloserCard(sessionId: string, roundIndex: number, cardId: string): Promise<CardSelectResponse>
  completeRound(sessionId: string, roundIndex: number): Promise<RoundCompleteResponse>
  
  // Analysis endpoints
  completeTest(sessionId: string): Promise<TestCompleteResponse>
  
  // Omen endpoints
  submitFreeQuestion(sessionId: string, question: string, classification: Classification): Promise<FreeQuestionResponse>
}
```

### Retry Logic

All API calls use exponential backoff retry logic:

- **Max Retries**: 2 attempts (3 total tries)
- **Backoff Strategy**: Exponential (1s, 2s, 4s)
- **Retryable Errors**: Network errors, 5xx server errors, timeouts
- **Non-Retryable Errors**: 4xx client errors (except 429 rate limit)

```typescript
// src/utils/retry.ts
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 2
): Promise<T> {
  let lastError: Error;
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries && isRetryable(error)) {
        const delay = Math.pow(2, i) * 1000;
        await sleep(delay);
      } else {
        break;
      }
    }
  }
  throw lastError;
}
```

## Endpoints

### 1. Session Management

#### Start Session

**Endpoint**: `POST /api/session/start`

**Purpose**: Initialize a new ritual session with selected mode

**Request**:
```json
{
  "mode": "normal" | "deep"
}
```

**Response**:
```json
{
  "sessionId": "uuid-string",
  "mode": "normal" | "deep",
  "currentRoundIndex": 0,
  "rounds": [
    {
      "roundIndex": 0,
      "deckId": "A",
      "cardIds": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"],
      "fearSelections": [],
      "closerSelections": [],
      "phase": "fear"
    }
  ],
  "vectorScores": {}
}
```

**Frontend Usage**:
```typescript
// In SplashScreen component
const handleModeSelect = async (mode: "normal" | "deep") => {
  try {
    const response = await apiService.startSession(mode);
    sessionStore.setSession(response);
    storageService.saveSessionId(response.sessionId);
    uiStore.navigateToScreen("mirrorRound");
  } catch (error) {
    uiStore.setError("Failed to start session");
  }
};
```

**Error Codes**:
- `400`: Invalid mode parameter
- `500`: Server error during session creation

---

#### Get Session

**Endpoint**: `GET /api/session/{sessionId}`

**Purpose**: Retrieve current session state (used for restoration)

**Request**: No body (sessionId in URL)

**Response**:
```json
{
  "sessionId": "uuid-string",
  "mode": "normal" | "deep",
  "currentRoundIndex": 2,
  "rounds": [...],
  "vectorScores": {
    "F1": 0.75,
    "F2": -0.3,
    ...
  },
  "shadowProfile": {...},
  "personaSnapshotTitle": "The Watchful Guardian",
  "personaSnapshotText": "You flinch at rigid faces...",
  "readingParagraphs": [...],
  "ritualHint": "...",
  "personalityDigest": "...",
  "freeQuestion": "...",
  "omenText": "..."
}
```

**Frontend Usage**:
```typescript
// In session restoration logic
const restoreSession = async () => {
  const storedSessionId = storageService.getSessionId();
  if (!storedSessionId) return;
  
  try {
    const session = await apiService.getSession(storedSessionId);
    sessionStore.setSession(session);
    // Navigate to appropriate screen based on session state
  } catch (error) {
    storageService.clearSessionId();
    uiStore.navigateToScreen("splash");
  }
};
```

**Error Codes**:
- `404`: Session not found (expired or invalid)
- `500`: Server error retrieving session

---

### 2. Round Operations

#### Start Round

**Endpoint**: `POST /api/session/{sessionId}/round/{roundIndex}/start`

**Purpose**: Initialize a new round (loads cards, resets phase)

**Request**: No body

**Response**:
```json
{
  "roundIndex": 1,
  "deckId": "B",
  "cardIds": ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8"],
  "phase": "fear"
}
```

**Frontend Usage**:
```typescript
// In TransitionScreen after animation
const loadNextRound = async () => {
  const nextRoundIndex = sessionStore.currentRoundIndex + 1;
  try {
    const round = await apiService.startRound(sessionId, nextRoundIndex);
    sessionStore.updateRound(round);
    uiStore.navigateToScreen("mirrorRound");
  } catch (error) {
    uiStore.setError("Failed to load next round");
  }
};
```

**Error Codes**:
- `404`: Session not found
- `400`: Invalid round index
- `500`: Server error starting round

---

#### Select Fear Card

**Endpoint**: `POST /api/session/{sessionId}/round/{roundIndex}/fear`

**Purpose**: Record a fear card selection

**Request**:
```json
{
  "cardId": "A3"
}
```

**Response**:
```json
{
  "success": true,
  "fearSelections": ["A3"],
  "phase": "fear",
  "vectorScores": {
    "F1": 0.2,
    "F2": -0.1,
    ...
  }
}
```

**Frontend Usage**:
```typescript
// In MirrorRoundScreen during fear phase
const handleCardSelect = async (cardId: string) => {
  if (phase !== "fear") return;
  
  try {
    const response = await apiService.selectFearCard(sessionId, roundIndex, cardId);
    sessionStore.updateRound({
      fearSelections: response.fearSelections,
      phase: response.phase
    });
    sessionStore.setVectorScores(response.vectorScores);
    
    // Check if phase transition needed
    if (response.fearSelections.length === 2) {
      uiStore.setPhase("closer");
    }
  } catch (error) {
    uiStore.setError("Failed to record selection");
  }
};
```

**Error Codes**:
- `404`: Session or round not found
- `400`: Invalid card ID or phase
- `409`: Card already selected
- `500`: Server error processing selection

---

#### Select Closer Card

**Endpoint**: `POST /api/session/{sessionId}/round/{roundIndex}/closer`

**Purpose**: Record a closer card selection

**Request**:
```json
{
  "cardId": "A7"
}
```

**Response**:
```json
{
  "success": true,
  "closerSelections": ["A7"],
  "phase": "closer",
  "vectorScores": {
    "F1": 0.5,
    "F2": 0.3,
    ...
  }
}
```

**Frontend Usage**: Similar to fear card selection

**Error Codes**: Same as fear card selection

---

#### Complete Round

**Endpoint**: `POST /api/session/{sessionId}/round/{roundIndex}/complete`

**Purpose**: Finalize round and update scores

**Request**: No body

**Response**:
```json
{
  "success": true,
  "roundComplete": true,
  "currentRoundIndex": 1,
  "vectorScores": {
    "F1": 0.65,
    "F2": -0.2,
    ...
  },
  "allRoundsComplete": false
}
```

**Frontend Usage**:
```typescript
// In MirrorRoundScreen after 2 closer selections
const completeCurrentRound = async () => {
  try {
    const response = await apiService.completeRound(sessionId, roundIndex);
    sessionStore.setVectorScores(response.vectorScores);
    sessionStore.setCurrentRoundIndex(response.currentRoundIndex);
    
    if (response.allRoundsComplete) {
      // Trigger analysis
      await triggerAnalysis();
    } else {
      // Navigate to transition
      uiStore.navigateToScreen("transition");
    }
  } catch (error) {
    uiStore.setError("Failed to complete round");
  }
};
```

**Error Codes**:
- `404`: Session or round not found
- `400`: Round not ready to complete (missing selections)
- `500`: Server error completing round

---

### 3. Analysis

#### Complete Test

**Endpoint**: `POST /api/session/{sessionId}/complete`

**Purpose**: Trigger psychological analysis after all rounds complete

**Request**: No body

**Response**:
```json
{
  "success": true,
  "analysis": {
    "shadow_title": "The Watchful Guardian",
    "persona_snapshot_title": "The Watchful Guardian",
    "persona_snapshot_text": "You flinch at rigid faces yet carry a small judge inside your own chest. You keep watch over others' moods, terrified of being the one who fails them. It is easier to disappear into thought than to admit how much you want someone to stay.",
    "reading_paragraphs": [
      "Your selections reveal a deep tension between control and surrender...",
      "The faces you rejected speak to a fear of rigidity...",
      "Yet the faces you accepted suggest a longing for connection..."
    ],
    "ritual_hint": "Light a candle at midnight and speak your fear aloud three times.",
    "personality_digest": "Control-seeking, empathic, introspective, connection-hungry",
    "factorScores": {
      "F1": 0.75,
      "F2": -0.3,
      "F3": 0.5,
      "F4": 0.2,
      "F5": -0.6,
      "F6": 0.8,
      "F7": 0.1,
      "F8": -0.4
    },
    "derivedFlags": {
      "dominantFactors": ["F1", "F6"],
      "rejectedFactors": ["F5", "F2"],
      "contradictions": ["F1 vs F5"],
      "compensations": ["F6 compensates for F2"],
      "surfaceVsShadowTension": "High control needs mask deep vulnerability"
    }
  }
}
```

**Frontend Usage**:
```typescript
// After final round completes
const triggerAnalysis = async () => {
  uiStore.setLoading(true);
  try {
    const response = await apiService.completeTest(sessionId);
    sessionStore.setAnalysis(response.analysis);
    uiStore.navigateToScreen("interpretation");
  } catch (error) {
    uiStore.setError("Failed to generate analysis");
  } finally {
    uiStore.setLoading(false);
  }
};
```

**Error Codes**:
- `404`: Session not found
- `400`: Not all rounds complete
- `500`: Server error during analysis (LLM failure)
- `503`: Analysis service temporarily unavailable

---

### 4. Omen Generation

#### Submit Free Question

**Endpoint**: `POST /api/session/{sessionId}/omen`

**Purpose**: Submit user question and receive omen or safety response

**Request**:
```json
{
  "question": "Will I get this job?",
  "classification": "relevant"
}
```

**Response (Relevant)**:
```json
{
  "route": "omen",
  "omen": {
    "omen_text": "The mirror shows a path splitting in two. One leads to recognition, the other to doubt. You will walk the first, but the second will follow like a shadow. Trust your preparation, but do not trust certainty.",
    "chosen_template_id": "template_07",
    "qrng_value_used": 42
  }
}
```

**Response (Irrelevant)**:
```json
{
  "route": "irrelevant_rejection",
  "safetyResponse": "The mirror fogs over. You offer no question, only noise. Do not waste my breath again."
}
```

**Response (Inappropriate)**:
```json
{
  "route": "inappropriate_rejection",
  "safetyResponse": "The mirror recoils. Those words have no place in this ritual. I will not carry them for you."
}
```

**Response (Harmful)**:
```json
{
  "route": "crisis_support",
  "safetyResponse": "If you are struggling or thinking about harming yourself, please seek immediate help from a trusted person or local emergency services. You deserve support and you are not alone."
}
```

**Frontend Usage**:
```typescript
// In FinalOmenScreen
const handleQuestionSubmit = async (question: string) => {
  // First classify the question
  const classification = await classificationService.classify(question);
  
  try {
    const response = await apiService.submitFreeQuestion(
      sessionId,
      question,
      classification
    );
    
    // Route based on response
    switch (response.route) {
      case "omen":
        sessionStore.setOmen(response.omen.omen_text);
        // Play omen voice, animate cracks
        await ttsService.synthesizeAndPlay(response.omen.omen_text);
        break;
        
      case "irrelevant_rejection":
      case "inappropriate_rejection":
        // Play witch rejection voice
        await ttsService.synthesizeAndPlay(response.safetyResponse);
        break;
        
      case "crisis_support":
        // Display text only, no witch voice
        uiStore.setError(response.safetyResponse);
        break;
    }
  } catch (error) {
    uiStore.setError("Failed to receive omen");
  }
};
```

**Error Codes**:
- `404`: Session not found
- `400`: Invalid classification or missing question
- `500`: Server error during omen generation (LLM or QRNG failure)
- `503`: Omen service temporarily unavailable

---

## Error Handling

### Error Response Format

All errors follow a consistent format:

```json
{
  "detail": "Human-readable error message",
  "error_code": "ERROR_CODE",
  "status_code": 400
}
```

### Error Categories

#### 1. Network Errors

**Symptoms**: Connection refused, timeout, DNS failure

**Handling**:
```typescript
try {
  const response = await apiService.startSession(mode);
} catch (error) {
  if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
    uiStore.setError("Cannot reach server. Please check your connection.");
  }
}
```

**Retry**: Yes (automatic with exponential backoff)

---

#### 2. Client Errors (4xx)

**400 Bad Request**: Invalid input
```typescript
{
  "detail": "Invalid mode: must be 'normal' or 'deep'",
  "error_code": "INVALID_MODE",
  "status_code": 400
}
```

**404 Not Found**: Resource doesn't exist
```typescript
{
  "detail": "Session not found or expired",
  "error_code": "SESSION_NOT_FOUND",
  "status_code": 404
}
```

**409 Conflict**: State conflict
```typescript
{
  "detail": "Card already selected in this phase",
  "error_code": "CARD_ALREADY_SELECTED",
  "status_code": 409
}
```

**Handling**:
```typescript
try {
  await apiService.selectFearCard(sessionId, roundIndex, cardId);
} catch (error) {
  if (error.response?.status === 409) {
    // Card already selected, ignore
    return;
  }
  if (error.response?.status === 404) {
    // Session expired, restart
    storageService.clearSessionId();
    uiStore.navigateToScreen("splash");
  }
}
```

**Retry**: No (except 429 rate limit)

---

#### 3. Server Errors (5xx)

**500 Internal Server Error**: Backend failure
```typescript
{
  "detail": "Failed to generate analysis: LLM timeout",
  "error_code": "ANALYSIS_FAILED",
  "status_code": 500
}
```

**503 Service Unavailable**: Temporary unavailability
```typescript
{
  "detail": "Analysis service temporarily unavailable",
  "error_code": "SERVICE_UNAVAILABLE",
  "status_code": 503
}
```

**Handling**:
```typescript
try {
  await apiService.completeTest(sessionId);
} catch (error) {
  if (error.response?.status >= 500) {
    uiStore.setError("Server error. Please try again in a moment.");
  }
}
```

**Retry**: Yes (automatic with exponential backoff)

---

### Error Display

User-friendly error messages are shown via `ErrorDisplay` component:

```typescript
// In uiStore
setError(message: string) {
  this.error = message;
  // Auto-clear after 5 seconds
  setTimeout(() => {
    this.error = null;
  }, 5000);
}
```

Error messages follow these guidelines:
- Clear and actionable
- No technical jargon
- Suggest next steps when possible
- Maintain horror atmosphere where appropriate

---

## Request/Response Interceptors

### Request Interceptor

Adds authentication and logging:

```typescript
client.interceptors.request.use(
  (config) => {
    // Add timestamp for logging
    config.metadata = { startTime: Date.now() };
    
    // Log request (debug mode only)
    if (DEBUG) {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
```

### Response Interceptor

Handles errors and logging:

```typescript
client.interceptors.response.use(
  (response) => {
    // Log response time (debug mode only)
    if (DEBUG) {
      const duration = Date.now() - response.config.metadata.startTime;
      console.log(`[API] ${response.config.url} completed in ${duration}ms`);
    }
    
    return response;
  },
  (error) => {
    // Parse error response
    const errorMessage = error.response?.data?.detail || error.message;
    const errorCode = error.response?.data?.error_code;
    
    // Log error
    console.error(`[API Error] ${errorCode}: ${errorMessage}`);
    
    // Enhance error object
    error.userMessage = getUserFriendlyMessage(errorCode, errorMessage);
    
    return Promise.reject(error);
  }
);
```

---

## Testing

### Unit Tests

Test API service methods with mocked Axios:

```typescript
// src/services/api.service.test.ts
describe("ApiService", () => {
  it("should start session with correct mode", async () => {
    const mockResponse = { sessionId: "test-id", mode: "normal" };
    vi.spyOn(axios, "post").mockResolvedValue({ data: mockResponse });
    
    const result = await apiService.startSession("normal");
    
    expect(result).toEqual(mockResponse);
    expect(axios.post).toHaveBeenCalledWith("/api/session/start", { mode: "normal" });
  });
});
```

### Integration Tests

Test complete API flows:

```typescript
// src/App.integration.test.tsx
it("should complete normal mode flow", async () => {
  // Start session
  const session = await apiService.startSession("normal");
  
  // Complete 3 rounds
  for (let i = 0; i < 3; i++) {
    await apiService.selectFearCard(session.sessionId, i, "A1");
    await apiService.selectFearCard(session.sessionId, i, "A2");
    await apiService.selectCloserCard(session.sessionId, i, "A3");
    await apiService.selectCloserCard(session.sessionId, i, "A4");
    await apiService.completeRound(session.sessionId, i);
  }
  
  // Trigger analysis
  const analysis = await apiService.completeTest(session.sessionId);
  expect(analysis.analysis).toBeDefined();
});
```

---

## Performance Considerations

### Request Batching

Avoid rapid sequential requests:

```typescript
// Bad: Sequential requests
await apiService.selectFearCard(sessionId, roundIndex, "A1");
await apiService.selectFearCard(sessionId, roundIndex, "A2");

// Good: Batch if possible (not currently supported by backend)
// Future enhancement: batch selection endpoint
```

### Caching

Session state is cached in Zustand stores to minimize API calls:

```typescript
// Only fetch session if not in store
const getOrFetchSession = async (sessionId: string) => {
  const cached = sessionStore.getState();
  if (cached.sessionId === sessionId) {
    return cached;
  }
  return await apiService.getSession(sessionId);
};
```

### Timeout Configuration

```typescript
const client = axios.create({
  baseURL: config.backendUrl,
  timeout: 30000, // 30 seconds
  headers: {
    "Content-Type": "application/json",
  },
});
```

---

## Security

### HTTPS Only

All API communication uses HTTPS in production:

```typescript
// Enforce HTTPS in production
if (import.meta.env.PROD && !config.backendUrl.startsWith("https://")) {
  throw new Error("Backend URL must use HTTPS in production");
}
```

### No Sensitive Data in URLs

Session IDs and user data are sent in request bodies, not URL parameters (except for session ID in path which is acceptable).

### CORS Configuration

Backend must allow frontend origin:

```python
# Backend CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.web.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Monitoring

### Analytics

Track API calls for monitoring:

```typescript
// In analytics.service.ts
export const trackApiCall = (endpoint: string, duration: number, success: boolean) => {
  if (!config.enableAnalytics) return;
  
  // Log to analytics service
  console.log(`[Analytics] API ${endpoint}: ${duration}ms, success: ${success}`);
};
```

### Error Logging

Log errors for debugging:

```typescript
export const logApiError = (endpoint: string, error: any) => {
  console.error(`[API Error] ${endpoint}:`, {
    message: error.message,
    code: error.response?.data?.error_code,
    status: error.response?.status,
    timestamp: new Date().toISOString(),
  });
};
```

---

## Summary

The API integration layer provides:

- **Robust error handling** with retry logic and user-friendly messages
- **Type-safe** request/response handling with TypeScript
- **Automatic retries** for transient failures
- **Session persistence** for seamless user experience
- **Safety-first** omen generation with classification routing
- **Performance optimization** through caching and timeout configuration

For backend API implementation details, see `backend/API_REFERENCE.md`.

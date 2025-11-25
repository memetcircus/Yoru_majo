/**
 * Central export point for all type definitions in Yoru Majo frontend.
 */

// Session types
export type {
  GameMode,
  RoundPhase,
  CardSelection,
  RoundData,
  VectorScores,
  ShadowProfile,
  AnalysisResult,
  DerivedFlags,
  SessionState,
} from "./session.types";

// API types
export type {
  Classification,
  ResponseRoute,
  StartSessionRequest,
  StartSessionResponse,
  GetSessionResponse,
  RoundStartRequest,
  RoundStartResponse,
  CardSelectRequest,
  CardSelectResponse,
  RoundCompleteRequest,
  RoundCompleteResponse,
  TestCompleteResponse,
  FreeQuestionRequest,
  OmenData,
  FreeQuestionResponse,
  ApiErrorResponse,
} from "./api.types";

// Audio types
export type {
  AudioChannel,
  PlaybackState,
  VoiceCategory,
  SfxId,
  BgmTrackId,
  AudioResource,
  VoiceSet,
  AudioConfig,
  AudioPlaybackOptions,
  TtsOptions,
  AudioChannelState,
  AudioEngineState,
  AudioPreloadProgress,
} from "./audio.types";

// Resource types
export type {
  CardResources,
  VisualResources,
  AudioResources,
  ResourceManifest,
  ResourceLoadState,
  AssetType,
  AssetLoadResult,
} from "./resources.types";

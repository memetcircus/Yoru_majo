/**
 * Audio-related type definitions for Yoru Majo frontend.
 * Defines types for audio channels, playback, and resource management.
 */

// ============================================================================
// Audio Playback Rate Constants
// ============================================================================

/**
 * Playback rate for static pre-recorded voice clips (MP3 files)
 * Adjust this value to control the speed of all static witch voices:
 * - 1.0 = normal speed (no pitch change)
 * - 1.05 = 5% faster (minimal pitch change, recommended max)
 * - 1.08 = 8% faster (slight chipmunk effect starts)
 * - 1.1+ = noticeable pitch increase (chipmunk effect)
 * 
 * Note: Howler.js changes both speed AND pitch together. Values above 1.05
 * will make the voice sound higher-pitched. For pitch preservation, we would
 * need to implement time-stretching with Tone.js or soundtouch-js.
 * 
 * This affects: intro voices, round voices, interpret intro/outro, etc.
 */
export const STATIC_VOICE_PLAYBACK_RATE = 1.05;

/**
 * Playback rate for dynamic TTS-generated voice (ElevenLabs)
 * Currently set to 1.0 (normal speed) for natural quality.
 * The persona snapshot uses this rate.
 */
export const DYNAMIC_VOICE_PLAYBACK_RATE = 1.0;

// ============================================================================
// Audio Channel Types
// ============================================================================

/**
 * Audio channel types
 */
export type AudioChannel = "bgm" | "voice" | "sfx" | "whisper";

/**
 * Audio playback state
 */
export type PlaybackState = "idle" | "loading" | "playing" | "paused" | "stopped" | "error";

/**
 * Voice category types for witch voice clips
 */
export type VoiceCategory =
  | "intro"
  | "closer"
  | "entrance"
  | "fear"
  | "interpret_intro"
  | "interpret_outro"
  | "omen_outro"
  | "reveal"
  | "round"
  | "outro";

/**
 * Sound effect identifiers
 */
export type SfxId =
  | "ui_mirror_tap"
  | "card_flash"
  | "card_flash_center"
  | "card_flash_ring"
  | "card_flash_ring_rev"
  | "card_flash_blast"
  | "card_focus_glow"
  | "card_spark_trail"
  | "card_spark_trail_rev"
  | "ritual_whisper_hit1"
  | "ritual_whisper_hit2"
  | "ritual_whisper_hit3"
  | "transition_rain_swipe";

/**
 * Background music track identifiers
 */
export type BgmTrackId = "main_loop_long" | "main_loop" | "rainy_neon" | "ritual";

/**
 * Audio resource metadata
 */
export interface AudioResource {
  file: string;
  weight: number;
  durationHintSec: number;
}

/**
 * Voice set structure for normal/deep modes
 */
export interface VoiceSet {
  basePath: string;
  categories: Record<VoiceCategory, string[]>;
}

/**
 * Audio configuration for the audio engine
 */
export interface AudioConfig {
  bgmVolume: number; // 0.0 to 1.0
  voiceVolume: number; // 0.0 to 1.0
  sfxVolume: number; // 0.0 to 1.0
  whisperVolume: number; // 0.0 to 1.0
  duckingAmount: number; // BGM volume reduction when voice plays (e.g., 0.5 for -6dB)
  maxConcurrentSfx: number; // Maximum concurrent SFX (default: 4)
  whisperCooldownMs: number; // Cooldown between whispers (default: 600ms)
}

/**
 * Audio playback options
 */
export interface AudioPlaybackOptions {
  loop?: boolean;
  volume?: number;
  fadeInMs?: number;
  fadeOutMs?: number;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

/**
 * TTS synthesis options
 */
export interface TtsOptions {
  voiceId?: string;
  model?: string;
  speedMultiplier?: number; // Playback speed (e.g., 1.35 for persona snapshot)
  stability?: number;
  similarityBoost?: number;
}

/**
 * Audio channel state
 */
export interface AudioChannelState {
  channel: AudioChannel;
  state: PlaybackState;
  currentTrack?: string;
  volume: number;
  isDucked: boolean;
}

/**
 * Audio engine state
 */
export interface AudioEngineState {
  initialized: boolean;
  channels: Record<AudioChannel, AudioChannelState>;
  activeSfxCount: number;
  lastWhisperTime: number;
}

/**
 * Audio preload progress
 */
export interface AudioPreloadProgress {
  total: number;
  loaded: number;
  current?: string;
  percentage: number;
}

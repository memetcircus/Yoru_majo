/**
 * Audio state management store using Zustand.
 * Manages audio playback state for BGM, voice, and audio initialization.
 * 
 * Requirements: 6.1
 */

import { create } from "zustand";

/**
 * Available background music tracks
 */
export const BG_MUSIC_TRACKS = [
  '/assets/audio/bg/bg_music_yoromajo_main_loop.mp3',
  '/assets/audio/bg/bg_music_yoromajo_main_loop_long.mp3',
  '/assets/audio/bg/bg_music_yoromajo_rainy_neon_loop.mp3',
  '/assets/audio/bg/bg_music_yoromajo_ritual_loop.mp3',
] as const;

/**
 * Audio store state interface
 */
interface AudioStore {
  // Playback states
  isBgmPlaying: boolean;
  isVoicePlaying: boolean;
  currentBgmTrack: string | null;
  selectedBgTrack: string | null;

  // Initialization state
  audioInitialized: boolean;

  // Actions
  setBgmPlaying: (isPlaying: boolean, trackId?: string | null) => void;
  setVoicePlaying: (isPlaying: boolean) => void;
  setAudioInitialized: (initialized: boolean) => void;
  selectRandomBgTrack: () => string;
  setSelectedBgTrack: (track: string) => void;
  resetAudioState: () => void;
}

/**
 * Initial state for the audio store
 */
const initialState = {
  isBgmPlaying: false,
  isVoicePlaying: false,
  currentBgmTrack: null,
  selectedBgTrack: null,
  audioInitialized: false,
};

/**
 * Audio store
 * 
 * Manages audio playback state including:
 * - BGM playback status and current track
 * - Voice playback status
 * - Audio system initialization status
 * 
 * This store tracks state only; actual audio playback is handled by the audio service.
 */
export const useAudioStore = create<AudioStore>((set) => ({
  ...initialState,

  /**
   * Set BGM playback state
   * @param isPlaying - Whether BGM is currently playing
   * @param trackId - Optional track ID (if starting playback)
   */
  setBgmPlaying: (isPlaying, trackId = undefined) =>
    set((state) => ({
      isBgmPlaying: isPlaying,
      currentBgmTrack: trackId !== undefined ? trackId : state.currentBgmTrack,
    })),

  /**
   * Set voice playback state
   * @param isPlaying - Whether witch voice is currently playing
   */
  setVoicePlaying: (isPlaying) =>
    set({
      isVoicePlaying: isPlaying,
    }),

  /**
   * Set audio initialization state
   * @param initialized - Whether audio system has been initialized
   */
  setAudioInitialized: (initialized) =>
    set({
      audioInitialized: initialized,
    }),

  /**
   * Select a random background music track
   * @returns The selected track path
   */
  selectRandomBgTrack: () => {
    const randomIndex = Math.floor(Math.random() * BG_MUSIC_TRACKS.length);
    const selectedTrack = BG_MUSIC_TRACKS[randomIndex] as string;
    set({ selectedBgTrack: selectedTrack });
    console.log('[AudioStore] Random BG track selected:', selectedTrack);
    return selectedTrack;
  },

  /**
   * Set the selected background music track
   * @param track - Track path to set
   */
  setSelectedBgTrack: (track) =>
    set({ selectedBgTrack: track }),

  /**
   * Reset all audio state (e.g., on session end)
   */
  resetAudioState: () =>
    set(initialState),
}));

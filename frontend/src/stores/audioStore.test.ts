/**
 * Unit tests for audioStore
 * Tests audio playback state tracking
 * 
 * Requirements: 6.1, 8.4
 */

import { describe, it, expect, beforeEach } from "vitest";
import { useAudioStore } from "./audioStore";

describe("audioStore", () => {
  // Reset store before each test
  beforeEach(() => {
    useAudioStore.getState().resetAudioState();
  });

  describe("setBgmPlaying", () => {
    it("should set BGM playing state to true", () => {
      const store = useAudioStore.getState();

      store.setBgmPlaying(true);

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(true);
    });

    it("should set BGM playing state to false", () => {
      const store = useAudioStore.getState();

      store.setBgmPlaying(true);
      store.setBgmPlaying(false);

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(false);
    });

    it("should set current BGM track when starting playback", () => {
      const store = useAudioStore.getState();

      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(true);
      expect(state.currentBgmTrack).toBe("bg_music_yoromajo_main_loop");
    });

    it("should preserve track ID when stopping playback without providing trackId", () => {
      const store = useAudioStore.getState();

      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      store.setBgmPlaying(false);

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(false);
      expect(state.currentBgmTrack).toBe("bg_music_yoromajo_main_loop");
    });

    it("should update track ID when switching tracks", () => {
      const store = useAudioStore.getState();

      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      store.setBgmPlaying(true, "bg_music_yoromajo_ritual_loop");

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(true);
      expect(state.currentBgmTrack).toBe("bg_music_yoromajo_ritual_loop");
    });

    it("should clear track ID when explicitly set to null", () => {
      const store = useAudioStore.getState();

      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      store.setBgmPlaying(false, null);

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(false);
      expect(state.currentBgmTrack).toBeNull();
    });
  });

  describe("setVoicePlaying", () => {
    it("should set voice playing state to true", () => {
      const store = useAudioStore.getState();

      store.setVoicePlaying(true);

      const state = useAudioStore.getState();
      expect(state.isVoicePlaying).toBe(true);
    });

    it("should set voice playing state to false", () => {
      const store = useAudioStore.getState();

      store.setVoicePlaying(true);
      store.setVoicePlaying(false);

      const state = useAudioStore.getState();
      expect(state.isVoicePlaying).toBe(false);
    });

    it("should toggle voice playing state", () => {
      const store = useAudioStore.getState();

      store.setVoicePlaying(true);
      expect(useAudioStore.getState().isVoicePlaying).toBe(true);

      store.setVoicePlaying(false);
      expect(useAudioStore.getState().isVoicePlaying).toBe(false);

      store.setVoicePlaying(true);
      expect(useAudioStore.getState().isVoicePlaying).toBe(true);
    });
  });

  describe("setAudioInitialized", () => {
    it("should set audio initialized state to true", () => {
      const store = useAudioStore.getState();

      store.setAudioInitialized(true);

      const state = useAudioStore.getState();
      expect(state.audioInitialized).toBe(true);
    });

    it("should set audio initialized state to false", () => {
      const store = useAudioStore.getState();

      store.setAudioInitialized(true);
      store.setAudioInitialized(false);

      const state = useAudioStore.getState();
      expect(state.audioInitialized).toBe(false);
    });
  });

  describe("resetAudioState", () => {
    it("should reset all audio state to initial values", () => {
      const store = useAudioStore.getState();

      // Set up some state
      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      store.setVoicePlaying(true);
      store.setAudioInitialized(true);

      // Reset
      store.resetAudioState();

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(false);
      expect(state.isVoicePlaying).toBe(false);
      expect(state.currentBgmTrack).toBeNull();
      expect(state.audioInitialized).toBe(false);
    });
  });

  describe("complex playback scenarios", () => {
    it("should handle BGM and voice playing simultaneously", () => {
      const store = useAudioStore.getState();

      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      store.setVoicePlaying(true);

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(true);
      expect(state.isVoicePlaying).toBe(true);
      expect(state.currentBgmTrack).toBe("bg_music_yoromajo_main_loop");
    });

    it("should handle voice ducking scenario (BGM continues while voice plays)", () => {
      const store = useAudioStore.getState();

      // Start BGM
      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      expect(useAudioStore.getState().isBgmPlaying).toBe(true);

      // Start voice (BGM should still be playing, just ducked)
      store.setVoicePlaying(true);
      expect(useAudioStore.getState().isBgmPlaying).toBe(true);
      expect(useAudioStore.getState().isVoicePlaying).toBe(true);

      // Stop voice (BGM should still be playing)
      store.setVoicePlaying(false);
      expect(useAudioStore.getState().isBgmPlaying).toBe(true);
      expect(useAudioStore.getState().isVoicePlaying).toBe(false);
    });

    it("should handle BGM crossfade scenario", () => {
      const store = useAudioStore.getState();

      // Start first track
      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      expect(useAudioStore.getState().currentBgmTrack).toBe(
        "bg_music_yoromajo_main_loop"
      );

      // Crossfade to second track (still playing)
      store.setBgmPlaying(true, "bg_music_yoromajo_ritual_loop");
      expect(useAudioStore.getState().isBgmPlaying).toBe(true);
      expect(useAudioStore.getState().currentBgmTrack).toBe(
        "bg_music_yoromajo_ritual_loop"
      );
    });

    it("should track initialization before playback", () => {
      const store = useAudioStore.getState();

      // Initially not initialized
      expect(store.audioInitialized).toBe(false);

      // Initialize audio system
      store.setAudioInitialized(true);
      expect(useAudioStore.getState().audioInitialized).toBe(true);

      // Now can play audio
      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      expect(useAudioStore.getState().isBgmPlaying).toBe(true);
    });

    it("should handle complete ritual audio flow", () => {
      const store = useAudioStore.getState();

      // Initialize
      store.setAudioInitialized(true);

      // Splash screen - play entrance BGM
      store.setBgmPlaying(true, "bg_music_yoromajo_main_loop");
      expect(useAudioStore.getState().isBgmPlaying).toBe(true);

      // Play entrance voice
      store.setVoicePlaying(true);
      expect(useAudioStore.getState().isVoicePlaying).toBe(true);

      // Voice finishes
      store.setVoicePlaying(false);
      expect(useAudioStore.getState().isVoicePlaying).toBe(false);

      // Transition to ritual BGM
      store.setBgmPlaying(true, "bg_music_yoromajo_ritual_loop");
      expect(useAudioStore.getState().currentBgmTrack).toBe(
        "bg_music_yoromajo_ritual_loop"
      );

      // Play round intro voice
      store.setVoicePlaying(true);
      expect(useAudioStore.getState().isVoicePlaying).toBe(true);

      // Voice finishes
      store.setVoicePlaying(false);

      // End session - stop all audio
      store.setBgmPlaying(false);
      store.resetAudioState();

      const state = useAudioStore.getState();
      expect(state.isBgmPlaying).toBe(false);
      expect(state.isVoicePlaying).toBe(false);
      expect(state.currentBgmTrack).toBeNull();
    });
  });
});

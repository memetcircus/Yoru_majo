/**
 * useInterpretationAudio hook
 * 
 * Manages audio playback for the interpretation screen:
 * - Plays interpret intro voice based on mode
 * - Synthesizes persona snapshot text via TTS at 1.35× speed
 * - Plays persona snapshot voice
 * - Unlocks "Ask the mirror" button after voice finishes
 * 
 * Requirements: 4.5, 4.6, 4.7
 */

import { useEffect, useState, useCallback } from 'react';
import { Howl } from 'howler';
import { audioService } from '../services/audio.service';
import { ttsService } from '../services/tts.service';
import { useUiStore } from '../stores/uiStore';
import { STATIC_VOICE_PLAYBACK_RATE } from '../types/audio.types';
import type { GameMode } from '../types/session.types';
import React from 'react';

export interface UseInterpretationAudioOptions {
  mode: GameMode;
  witchVoiceSummary: string;
  autoPlay?: boolean;
}

export interface UseInterpretationAudioResult {
  isPlayingIntro: boolean;
  isPlayingSnapshot: boolean;
  playIntroVoice: () => void;
  playSnapshotVoice: () => Promise<void>;
  stopAllVoice: () => void;
  howlSound: Howl | null;
}

/**
 * Hook for managing interpretation screen audio
 * 
 * @param options - Configuration options
 * @returns Audio control functions and state
 */
export const useInterpretationAudio = ({
  mode,
  witchVoiceSummary,
  autoPlay = true,
}: UseInterpretationAudioOptions): UseInterpretationAudioResult => {
  const { unlockFreeChat } = useUiStore();
  const [isPlayingIntro, setIsPlayingIntro] = useState(false);
  const [isPlayingSnapshot, setIsPlayingSnapshot] = useState(false);
  const [hasPlayedSnapshot, setHasPlayedSnapshot] = useState(false);
  
  // Use ref to prevent duplicate calls in React Strict Mode
  const isPlayingRef = React.useRef(false);
  
  // Store Howler sound instance for jitter effect
  const [howlSound, setHowlSound] = React.useState<Howl | null>(null);

  /**
   * Get random interpret intro voice clip based on mode
   */
  const getInterpretIntroVoice = useCallback((gameMode: GameMode): string => {
    const basePath = gameMode === 'normal'
      ? '/assets/audio/voice/normal'
      : '/assets/audio/voice/deep';

    // Randomly select from 1-6 (most categories have 6 variants)
    const variant = Math.floor(Math.random() * 6) + 1;
    const paddedVariant = variant.toString().padStart(2, '0');

    if (gameMode === 'normal') {
      return `${basePath}/ym_interpret_intro_${paddedVariant}.mp3`;
    } else {
      return `${basePath}/ym_deep_interpret_intro_${paddedVariant}.mp3`;
    }
  }, []);

  /**
   * Play interpret intro voice
   * Requirements: 4.5
   * 
   * Uses STATIC_VOICE_PLAYBACK_RATE from audio.types.ts
   * To adjust speed for ALL static voices, edit that constant.
   */
  const playIntroVoice = useCallback(() => {
    if (!audioService.isInitialized()) {
      console.warn('[useInterpretationAudio] Audio service not initialized');
      return;
    }

    const voiceClip = getInterpretIntroVoice(mode);
    setIsPlayingIntro(true);

    console.log(`[useInterpretationAudio] Playing interpret intro voice: ${voiceClip} at ${STATIC_VOICE_PLAYBACK_RATE}× speed`);

    // Uses STATIC_VOICE_PLAYBACK_RATE from audio.types.ts
    audioService.playVoice(voiceClip, () => {
      setIsPlayingIntro(false);
      console.log('[useInterpretationAudio] Interpret intro voice finished');
    }, STATIC_VOICE_PLAYBACK_RATE);
  }, [mode, getInterpretIntroVoice]);

  /**
   * Synthesize and play persona snapshot voice at 1.35× speed
   * Requirements: 4.6
   */
  const playSnapshotVoice = useCallback(async () => {
    // Prevent multiple simultaneous playbacks using ref (guards against React Strict Mode)
    if (isPlayingRef.current) {
      console.log('[useInterpretationAudio] Already playing, skipping duplicate call');
      return;
    }
    
    if (hasPlayedSnapshot || isPlayingSnapshot) {
      console.log('[useInterpretationAudio] Snapshot already playing or played, skipping');
      return;
    }
    
    // Set ref immediately to block duplicate calls
    isPlayingRef.current = true;

    if (!audioService.isInitialized()) {
      console.warn('[useInterpretationAudio] Audio service not initialized');
      return;
    }

    if (!ttsService.isConfigured()) {
      console.warn('[useInterpretationAudio] TTS service not configured, skipping snapshot voice');
      // Unlock free chat immediately if TTS is not available
      unlockFreeChat();
      return;
    }

    if (!witchVoiceSummary || witchVoiceSummary.trim().length === 0) {
      console.warn('[useInterpretationAudio] No witch voice summary to synthesize');
      unlockFreeChat();
      return;
    }

    try {
      setHasPlayedSnapshot(true);
      setIsPlayingSnapshot(true);

      console.log('[useInterpretationAudio] ===== WITCH WILL READ =====');
      console.log('[useInterpretationAudio] Text:', witchVoiceSummary);
      console.log('[useInterpretationAudio] Length:', witchVoiceSummary.length, 'chars');
      console.log('[useInterpretationAudio] ===========================');
      console.log('[useInterpretationAudio] Synthesizing witch voice summary at 1.35× speed');

      // Synthesize at 1.35× speed (1.3-1.4× as specified in requirements)
      const { audioBuffer } = await ttsService.synthesize(witchVoiceSummary, {
        speedMultiplier: 1.35,
      });

      console.log(`[useInterpretationAudio] Synthesis complete, duration: ${audioBuffer.duration.toFixed(2)}s`);

      // Convert AudioBuffer to WAV Blob for Howler.js (Safari compatibility)
      console.log('[useInterpretationAudio] Converting AudioBuffer to WAV Blob for Howler...');
      const wavBlob = ttsService.audioBufferToWavBlob(audioBuffer);
      const audioUrl = URL.createObjectURL(wavBlob);
      console.log('[useInterpretationAudio] WAV Blob created, size:', wavBlob.size, 'bytes');

      // Play using Howler.js (much more reliable on Safari)
      const howl = new Howl({
        src: [audioUrl],
        format: ['wav'],
        volume: 0.6, // 60% volume - balanced with BGM
        html5: true, // Use HTML5 Audio for MediaElementSource (needed for jitter)
        onload: () => {
          console.log('[useInterpretationAudio] Howler audio loaded successfully');
        },
        onplay: () => {
          console.log('[useInterpretationAudio] Howler playback started');
          // Apply ducking to BGM
          audioService.setVoiceDucking(true);
          // Store Howler instance for jitter effect
          setHowlSound(howl);
        },
        onend: () => {
          console.log('[useInterpretationAudio] Howler playback ended');
          setIsPlayingSnapshot(false);
          audioService.setVoiceDucking(false);
          isPlayingRef.current = false;
          setHowlSound(null);
          
          // Clean up object URL
          URL.revokeObjectURL(audioUrl);
          
          // Unlock free chat after snapshot finishes
          unlockFreeChat();
          console.log('[useInterpretationAudio] Persona snapshot voice finished, free chat unlocked');
        },
        onloaderror: (_id, error) => {
          console.error('[useInterpretationAudio] Howler load error:', error);
          setIsPlayingSnapshot(false);
          audioService.setVoiceDucking(false);
          isPlayingRef.current = false;
          setHowlSound(null);
          URL.revokeObjectURL(audioUrl);
          unlockFreeChat();
        },
        onplayerror: (_id, error) => {
          console.error('[useInterpretationAudio] Howler play error:', error);
          // Try to unlock audio on iOS/Safari
          howl.once('unlock', () => {
            console.log('[useInterpretationAudio] Audio unlocked, retrying play...');
            howl.play();
          });
        },
      });

      // Start playback
      howl.play();
      console.log('[useInterpretationAudio] Howler play() called');

      console.log('[useInterpretationAudio] Playing persona snapshot voice');
    } catch (error) {
      console.error('[useInterpretationAudio] Failed to synthesize/play persona snapshot:', error);
      setIsPlayingSnapshot(false);
      audioService.setVoiceDucking(false);
      isPlayingRef.current = false; // Reset ref on error
      
      // Unlock free chat even on error (fallback to text-only)
      unlockFreeChat();
    }
  }, [witchVoiceSummary, unlockFreeChat, hasPlayedSnapshot, isPlayingSnapshot]);

  /**
   * Stop all voice playback
   */
  const stopAllVoice = useCallback(() => {
    audioService.stopVoice();
    audioService.setVoiceDucking(false);
    setIsPlayingIntro(false);
    setIsPlayingSnapshot(false);
  }, []);

  /**
   * Auto-play audio sequence on mount if enabled
   * 
   * NOTE: Intro voice is now played in AnalysisLoadingScreen (steering docs section 5.2)
   * This hook immediately shows witch overlay, then plays snapshot voice
   */
  useEffect(() => {
    if (!autoPlay) {
      return;
    }

    // Immediately set playing state to show witch overlay
    // This prevents scorecard from being visible before witch appears
    setIsPlayingSnapshot(true);
    setHasPlayedSnapshot(true);

    // Start playing snapshot voice immediately
    playSnapshotVoice();

    // Cleanup on unmount
    return () => {
      stopAllVoice();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  return {
    isPlayingIntro,
    isPlayingSnapshot,
    playIntroVoice,
    playSnapshotVoice,
    stopAllVoice,
    howlSound,
  };
};

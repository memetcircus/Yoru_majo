/**
 * SplashScreen Component
 * 
 * Initial screen where users select ritual mode (Normal or Deep)
 * Plays entrance audio and handles session initialization
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
 */

import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api.service';
import { audioService } from '../../services/audio.service';
import { useSessionStore } from '../../stores/sessionStore';
import { useUiStore } from '../../stores/uiStore';
import { useAudioStore } from '../../stores/audioStore';
import { storageService } from '../../services/storage.service';
import type { GameMode } from '../../types/session.types';
import './SplashScreen.css';

export interface SplashScreenProps {
  onModeSelect?: (mode: GameMode) => Promise<void>;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onModeSelect }) => {
  const [isSelecting, setIsSelecting] = useState(false);
  const setSession = useSessionStore((state) => state.setSession);
  const navigateToScreen = useUiStore((state) => state.navigateToScreen);
  const setError = useUiStore((state) => state.setError);
  const setLoading = useUiStore((state) => state.setLoading);
  const setBgmPlaying = useAudioStore((state) => state.setBgmPlaying);

  /**
   * Play entrance audio on first user interaction (button click)
   * Requirements: 1.5
   */
  const playEntranceAudio = async () => {
    try {
      // Initialize audio if not already done
      if (!audioService.isInitialized()) {
        await audioService.initialize();
      }

      // Play BGM from menu pool
      // Using the main loop BGM for splash screen
      audioService.playBgm('bg/bg_music_yoromajo_main_loop.mp3', true);
      setBgmPlaying(true, 'bg_music_yoromajo_main_loop');

      // Play random entrance voice clip
      // Entrance clips are numbered 01-06
      const entranceClipNumber = Math.floor(Math.random() * 6) + 1;
      const entranceClipId = `0${entranceClipNumber}`.slice(-2);
      const entranceClipPath = `voice/normal/ym_entrance_${entranceClipId}.mp3`;
      
      audioService.playVoice(entranceClipPath);

      console.log('[SplashScreen] Entrance audio started');
    } catch (error) {
      console.error('[SplashScreen] Failed to play entrance audio:', error);
      // Don't block UI if audio fails
    }
  };

  /**
   * Handle mode selection
   * Requirements: 1.2, 1.3, 1.4
   */
  const handleModeSelect = async (mode: GameMode) => {
    if (isSelecting) {
      return; // Prevent double-clicks
    }

    // Initialize audio on first user interaction
    try {
      if (!audioService.isInitialized()) {
        await audioService.initialize();
      }
      
      // Select BGM for this session (once per session)
      const selectedBgm = audioService.selectSessionBgm();
      console.log(`[SplashScreen] Selected BGM for session: ${selectedBgm}`);
      
      // Start playing the selected BGM
      audioService.playBgm();
      setBgmPlaying(true, selectedBgm);
    } catch (error) {
      console.error('[SplashScreen] Failed to initialize audio:', error);
    }

    setIsSelecting(true);
    setLoading(true);
    setError(null);

    try {
      console.log(`[SplashScreen] Mode selected: ${mode}`);

      // Call custom handler if provided (for testing)
      if (onModeSelect) {
        await onModeSelect(mode);
        return;
      }

      // Call API to start session
      const response = await apiService.startSession(mode);

      console.log('[SplashScreen] Session started:', response);

      // Store session data
      setSession(
        response.sessionId,
        response.mode,
        response.currentRoundIndex
      );

      // Persist session ID to local storage
      storageService.saveSessionId(response.sessionId);

      // Navigate to mirror round screen
      navigateToScreen('mirror_round');

      console.log('[SplashScreen] Navigated to mirror round');
    } catch (error) {
      console.error('[SplashScreen] Failed to start session:', error);
      
      // Display error message
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to start session. Please try again.';
      
      setError(errorMessage);
      setIsSelecting(false);
    } finally {
      setLoading(false);
    }
  };

  // Ref for video element to control playback
  const videoRef = React.useRef<HTMLVideoElement>(null);

  // Slow down video playback for smoother loop
  React.useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.75; // 75% speed for smoother effect
      videoRef.current.volume = 0; // Ensure no sound
    }
  }, []);

  return (
    <div className="splash-screen">
      {/* Video background */}
      <video
        ref={videoRef}
        className="splash-screen__video"
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="/assets/video/bg_splash_video.mp4" type="video/mp4" />
      </video>
      
      <div className="splash-content">
        {/* Title */}
        <h1 className="splash-title">
          <span className="title-main">Yoru Majo</span>
          <span className="title-subtitle">夜魔女</span>
        </h1>

        <p className="splash-tagline">Haunted Mirror Ritual</p>

        {/* Mode selection buttons */}
        <div className="mode-selection">
          <button
            className="mode-button mode-button-normal"
            onClick={() => handleModeSelect('normal')}
            disabled={isSelecting}
            aria-label="Start Surface Ritual - 3 rounds"
          >
            <span className="mode-button-title">Surface Ritual</span>
            <span className="mode-button-description">3 rounds</span>
          </button>

          <button
            className="mode-button mode-button-deep"
            onClick={() => handleModeSelect('deep')}
            disabled={isSelecting}
            aria-label="Start Shadow Ritual - 6 rounds"
          >
            <span className="mode-button-title">Shadow Ritual</span>
            <span className="mode-button-description">6 rounds</span>
          </button>
        </div>

        {/* Warning text */}
        <p className="splash-warning">
          This ritual explores psychological shadows.
          <br />
          Proceed with intention.
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;

/**
 * AnalysisLoadingScreen Component
 * 
 * Displays atmospheric loading screen while analysis is being generated.
 * Plays static witch voice immediately and shows animated "Mirror awaits you" message.
 * 
 * Requirements: Steering docs - Section 5.2
 */

import React, { useEffect } from 'react';
import { audioService } from '../../services/audio.service';
import { STATIC_VOICE_PLAYBACK_RATE } from '../../types/audio.types';
import type { GameMode } from '../../types/session.types';
import './AnalysisLoadingScreen.css';

export interface AnalysisLoadingScreenProps {
  /** Game mode (normal or deep) */
  mode: GameMode;
}

/**
 * Random loading messages for atmospheric effect
 */
const LOADING_MESSAGES = [
  'The mirror awaits you',
  'Reading the mirror',
  'Tracing your shadow',
  'Listening to the other side',
  'The ritual is starting',
  'Let the mirror speak',
  'Searching for your echo',
];

/**
 * AnalysisLoadingScreen component
 * 
 * Shows atmospheric loading animation while backend generates analysis.
 * Plays interpret intro voice immediately to avoid dead silence.
 */
export const AnalysisLoadingScreen: React.FC<AnalysisLoadingScreenProps> = ({ mode }) => {
  const [loadingMessage] = React.useState(() => {
    // Pick random message on mount
    return LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)];
  });

  useEffect(() => {
    if (!audioService.isInitialized()) {
      return;
    }

    // Play loading SFX (random selection from 3 files)
    const loadingSfxNumber = Math.floor(Math.random() * 3) + 1;
    const loadingSfxPath = `/assets/audio/sfx/loading_screen_0${loadingSfxNumber}.mp3`;
    
    console.log(`[AnalysisLoadingScreen] Playing loading SFX: ${loadingSfxPath}`);
    audioService.playSfx(loadingSfxPath);

    // Play interpret intro voice immediately (parallel with SFX)
    const voiceClip = getInterpretIntroVoice(mode);
    
    console.log(`[AnalysisLoadingScreen] Playing intro voice: ${voiceClip}`);
    audioService.playVoice(voiceClip, () => {
      console.log('[AnalysisLoadingScreen] Intro voice finished');
    }, STATIC_VOICE_PLAYBACK_RATE);

    // Cleanup: stop voice on unmount
    return () => {
      audioService.stopVoice();
    };
  }, [mode]);

  return (
    <div className="analysis-loading-screen">
      {/* Background: bathroom mirror */}
      <div className="analysis-loading-screen__background" />

      {/* Animated message */}
      <div className="analysis-loading-screen__content">
        <h2 className="analysis-loading-screen__title">
          {loadingMessage}
        </h2>
        
        {/* Kiro icon hunting animation */}
        <div className="analysis-loading-screen__icon-container">
          <img 
            src="/assets/img/kiro_base_icon.png" 
            alt="Loading" 
            className="analysis-loading-screen__icon"
          />
        </div>
      </div>

      {/* Screen reader announcement */}
      <div className="sr-only" role="status" aria-live="polite">
        Analyzing your shadow profile. Please wait...
      </div>
    </div>
  );
};

/**
 * Get random interpret intro voice clip based on mode
 */
function getInterpretIntroVoice(gameMode: GameMode): string {
  const basePath = gameMode === 'normal'
    ? '/assets/audio/voice/normal'
    : '/assets/audio/voice/deep';

  // Randomly select from 1-6
  const variant = Math.floor(Math.random() * 6) + 1;
  const paddedVariant = variant.toString().padStart(2, '0');

  if (gameMode === 'normal') {
    return `${basePath}/ym_interpret_intro_${paddedVariant}.mp3`;
  } else {
    return `${basePath}/ym_deep_interpret_intro_${paddedVariant}.mp3`;
  }
}

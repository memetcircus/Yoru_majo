/**
 * WitchSpeakingScreen component
 * 
 * Displays the witch silhouette in the mirror while she speaks the persona summary.
 * Shows bathroom background with witch silhouette overlay.
 * Witch silhouette jitters in sync with audio (TV static effect).
 * 
 * Visual layers (bottom to top):
 * 1. Background: bg_bathroom_tokyo_night_4k.png (unblurred)
 * 2. Witch silhouette: overlay_witch_silhouette_01.png with audio-synced jitter
 */

import React, { useEffect, useState, useRef } from 'react';
import { useAudioJitter } from '../../hooks/useAudioJitter';
import './WitchSpeakingScreen.css';

export interface WitchSpeakingScreenProps {
  /** Whether witch is currently speaking */
  isSpeaking: boolean;
  /** Howler sound instance for jitter sync (preferred) */
  howlSound?: any | null;
  /** Audio source for jitter sync (legacy) */
  audioSource?: AudioBufferSourceNode | null;
  /** Audio context for jitter sync (legacy) */
  audioContext?: AudioContext | null;
  /** Callback when animation completes */
  onAnimationComplete?: () => void;
}

/**
 * WitchSpeakingScreen component
 * 
 * Displays atmospheric witch silhouette while persona summary is being spoken.
 * Witch jitters in sync with audio amplitude (TV static effect).
 */
export const WitchSpeakingScreen: React.FC<WitchSpeakingScreenProps> = ({
  isSpeaking,
  howlSound,
  audioSource,
  audioContext,
  onAnimationComplete,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const silhouetteRef = useRef<HTMLDivElement>(null);

  // Get audio-synced jitter values
  const jitterValues = useAudioJitter({
    howlSound: howlSound || null,
    audioSource: audioSource || null,
    audioContext: audioContext || null,
    isActive: isSpeaking,
    intensity: 0.7,
  });

  useEffect(() => {
    if (isSpeaking) {
      // Trigger fade-in animation
      setIsVisible(true);
    } else {
      // Fade out when speaking stops
      setIsVisible(false);
      
      // Notify parent after fade-out completes
      const timer = setTimeout(() => {
        onAnimationComplete?.();
      }, 1000); // Match CSS transition duration
      
      return () => clearTimeout(timer);
    }
    // No cleanup needed for isSpeaking=true case
    return undefined;
  }, [isSpeaking, onAnimationComplete]);

  // Apply jitter values to silhouette via CSS variables
  useEffect(() => {
    if (silhouetteRef.current) {
      silhouetteRef.current.style.setProperty('--jitter-x', `${jitterValues.x}px`);
      silhouetteRef.current.style.setProperty('--jitter-y', `${jitterValues.y}px`);
      silhouetteRef.current.style.setProperty('--jitter-opacity', `${jitterValues.opacity}`);
    }
  }, [jitterValues]);

  return (
    <div 
      className={`witch-speaking-screen ${isVisible ? 'witch-speaking-screen--visible' : ''}`}
      role="presentation"
      aria-label="The witch speaks"
    >
      {/* Bathroom background (unblurred) */}
      <div className="witch-speaking-screen__frost" />

      {/* Witch silhouette with audio-synced jitter */}
      <div 
        ref={silhouetteRef}
        className="witch-speaking-screen__silhouette"
        style={{
          backgroundImage: 'url(/assets/img/overlay_witch_silhouette_01.png)',
        }}
      />
    </div>
  );
};

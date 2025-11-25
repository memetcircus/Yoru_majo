/**
 * TransitionScreen Component
 * 
 * Displays a frost + blackout transition animation between rounds.
 * Plays transition SFX and calls onComplete callback after animation finishes.
 * 
 * Requirements: 3.1, 3.2
 */

import React, { useEffect, useState } from 'react';
import { audioService } from '../../services/audio.service';
import './TransitionScreen.css';

export interface TransitionScreenProps {
  /**
   * Callback invoked when transition animation completes
   */
  onComplete: () => void;
  
  /**
   * Whether this is the final round (should trigger analysis)
   */
  isFinalRound?: boolean;
}

/**
 * TransitionScreen component
 * 
 * Renders a short frost + blackout transition between rounds.
 * - Frost creep animation (300ms)
 * - Blackout animation (1000ms)
 * - Plays transition SFX
 * - Calls onComplete after animation finishes
 * - If isFinalRound is true, shows "Analyzing..." message
 */
export const TransitionScreen: React.FC<TransitionScreenProps> = ({ 
  onComplete, 
  isFinalRound = false 
}) => {
  const [animationPhase, setAnimationPhase] = useState<'frost' | 'blackout' | 'complete'>('frost');

  useEffect(() => {
    // Play transition SFX when component mounts
    audioService.playSfx('sfx/sfx_transition_rain_swipe.mp3');

    // Frost phase: 300ms
    const frostTimer = setTimeout(() => {
      setAnimationPhase('blackout');
    }, 300);

    // Blackout phase: 1000ms (starts after frost)
    const blackoutTimer = setTimeout(() => {
      setAnimationPhase('complete');
      // Call onComplete callback
      onComplete();
    }, 300 + 1000); // Total: 1300ms

    // Cleanup timers on unmount
    return () => {
      clearTimeout(frostTimer);
      clearTimeout(blackoutTimer);
    };
  }, [onComplete]);

  return (
    <div className="transition-screen">
      {/* Frost creep overlay */}
      <div 
        className={`transition-frost ${animationPhase === 'frost' ? 'active' : ''}`}
        aria-hidden="true"
      />
      
      {/* Blackout overlay */}
      <div 
        className={`transition-blackout ${animationPhase === 'blackout' || animationPhase === 'complete' ? 'active' : ''}`}
        aria-hidden="true"
      />

      {/* Screen reader announcement */}
      <div className="sr-only" role="status" aria-live="polite">
        {isFinalRound ? 'Analyzing your shadow profile...' : 'Transitioning to next round...'}
      </div>
      
      {/* Optional message for final round */}
      {isFinalRound && animationPhase === 'blackout' && (
        <div className="transition-message">
          <p>The mirror is analyzing your shadow...</p>
        </div>
      )}
    </div>
  );
};

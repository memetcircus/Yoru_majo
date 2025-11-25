import React, { useEffect, useState } from 'react';
import './WitchSilhouette.css';

export interface WitchSilhouetteProps {
  isDeepMode: boolean;
  isVoicePlaying: boolean;
  flashProbability?: number; // 0 to 1, probability of flash per check
  checkInterval?: number; // milliseconds between checks
}

/**
 * WitchSilhouette component for occasional witch silhouette flash in deep mode.
 * Only appears during voice playback in deep mode.
 * 
 * Requirements: 7.6
 */
export const WitchSilhouette: React.FC<WitchSilhouetteProps> = ({
  isDeepMode,
  isVoicePlaying,
  flashProbability = 0.15,
  checkInterval = 3000,
}) => {
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    // Only flash in deep mode during voice playback
    if (!isDeepMode || !isVoicePlaying) {
      setIsFlashing(false);
      return;
    }

    const checkForFlash = () => {
      if (Math.random() < flashProbability) {
        setIsFlashing(true);
        // Flash lasts 300ms
        setTimeout(() => setIsFlashing(false), 300);
      }
    };

    // Check periodically for flash
    const intervalId = setInterval(checkForFlash, checkInterval);

    return () => clearInterval(intervalId);
  }, [isDeepMode, isVoicePlaying, flashProbability, checkInterval]);

  if (!isDeepMode || !isFlashing) {
    return null;
  }

  return (
    <div className="witch-silhouette" aria-hidden="true">
      <div className="witch-silhouette__image" />
    </div>
  );
};

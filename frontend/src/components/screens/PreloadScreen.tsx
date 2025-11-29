/**
 * PreloadScreen Component
 * 
 * Displays loading screen during initial asset preload.
 * Shows random atmospheric message and progress bar.
 * 
 * Requirements: 11.3 - Preload critical assets with progress
 */

import React from 'react';
import './PreloadScreen.css';

export interface PreloadScreenProps {
  /** Number of assets loaded */
  loaded: number;
  /** Total number of assets to load */
  total: number;
  /** Optional custom message */
  message?: string;
}

/**
 * Random preload messages for atmospheric effect
 */
const PRELOAD_MESSAGES = [
  'Preparing the ritual...',
  'Gathering the faces...',
  'Awakening the mirror...',
  'Loading the shadows...',
];

/**
 * PreloadScreen component
 * 
 * Shows atmospheric loading animation while assets are being preloaded.
 * Displays progress bar and asset count.
 */
export const PreloadScreen: React.FC<PreloadScreenProps> = ({ loaded, total, message }) => {
  const [loadingMessage] = React.useState(() => {
    // Pick random message on mount
    return PRELOAD_MESSAGES[Math.floor(Math.random() * PRELOAD_MESSAGES.length)];
  });

  const progressPercent = total > 0 ? Math.round((loaded / total) * 100) : 0;

  return (
    <div className="preload-screen">
      {/* Black background */}
      <div className="preload-screen__background" />

      {/* Content */}
      <div className="preload-screen__content">
        {/* Random atmospheric message */}
        <h2 className="preload-screen__title">
          {loadingMessage}
        </h2>
        
        {/* Kiro icon hunting animation */}
        <div className="preload-screen__icon-container">
          <img 
            src="/assets/img/kiro_base_icon.png" 
            alt="Loading" 
            className="preload-screen__icon"
          />
        </div>

        {/* Progress bar */}
        <div className="preload-screen__progress-container">
          <div className="preload-screen__progress-bar">
            <div 
              className="preload-screen__progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="preload-screen__progress-text">
            {message || `Loading assets... ${loaded}/${total}`}
          </p>
        </div>
      </div>

      {/* Screen reader announcement */}
      <div className="sr-only" role="status" aria-live="polite">
        Loading ritual assets. {progressPercent}% complete.
      </div>
    </div>
  );
};

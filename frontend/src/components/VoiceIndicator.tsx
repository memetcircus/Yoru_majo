import React from 'react';
import { useAudioStore } from '../stores/audioStore';
import './VoiceIndicator.css';

/**
 * VoiceIndicator component
 * 
 * Displays a visual indicator when the witch is speaking.
 * Shows animated waveform or pulsing effect during voice playback.
 * 
 * Requirements: 11.4
 */
export const VoiceIndicator: React.FC = () => {
  const isVoicePlaying = useAudioStore((state) => state.isVoicePlaying);

  if (!isVoicePlaying) {
    return null;
  }

  return (
    <div className="voice-indicator" role="status" aria-live="polite" aria-label="Witch is speaking">
      <div className="voice-indicator__container">
        <div className="voice-indicator__icon">
          <svg
            className="voice-indicator__waveform"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect className="voice-indicator__bar voice-indicator__bar--1" x="2" y="8" width="2" height="8" rx="1" />
            <rect className="voice-indicator__bar voice-indicator__bar--2" x="6" y="4" width="2" height="16" rx="1" />
            <rect className="voice-indicator__bar voice-indicator__bar--3" x="10" y="6" width="2" height="12" rx="1" />
            <rect className="voice-indicator__bar voice-indicator__bar--4" x="14" y="2" width="2" height="20" rx="1" />
            <rect className="voice-indicator__bar voice-indicator__bar--5" x="18" y="5" width="2" height="14" rx="1" />
            <rect className="voice-indicator__bar voice-indicator__bar--6" x="22" y="7" width="2" height="10" rx="1" />
          </svg>
        </div>
        <span className="voice-indicator__text">The witch speaks...</span>
      </div>
    </div>
  );
};

import React from 'react';
import './LoadingIndicator.css';

export type LoadingState = 
  | 'initializing'
  | 'api_call'
  | 'audio_loading'
  | 'omen_generating';

export interface LoadingIndicatorProps {
  state?: LoadingState;
  message?: string;
  progress?: number; // 0-100 percentage for progress bar
}

/**
 * LoadingIndicator component for displaying loading states.
 * Supports different loading states with appropriate messages and optional progress bar.
 * 
 * Requirements: 11.1, 11.2, 11.3, 11.5
 */
export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  state = 'initializing',
  message,
  progress,
}) => {
  const defaultMessages: Record<LoadingState, string> = {
    initializing: 'Preparing the ritual...',
    api_call: 'Consulting the mirror...',
    audio_loading: 'Awakening the voices...',
    omen_generating: 'The mirror is thinking...',
  };

  const displayMessage = message || defaultMessages[state];

  return (
    <div className="loading-indicator" role="status" aria-live="polite">
      <div className="loading-indicator__spinner">
        <div className="loading-indicator__circle loading-indicator__circle--1" />
        <div className="loading-indicator__circle loading-indicator__circle--2" />
        <div className="loading-indicator__circle loading-indicator__circle--3" />
      </div>
      <p className="loading-indicator__message">{displayMessage}</p>
      {progress !== undefined && (
        <div className="loading-indicator__progress">
          <div 
            className="loading-indicator__progress-bar"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      )}
      <span className="sr-only">Loading</span>
    </div>
  );
};

import React from 'react';
import { useUiStore } from '../stores/uiStore';
import './ErrorDisplay.css';

/**
 * ErrorDisplay component
 * 
 * Displays user-friendly error messages from the UI store.
 * Shows errors for network failures, backend errors, and audio errors.
 * 
 * Requirements: 8.3, 8.5
 */
export const ErrorDisplay: React.FC = () => {
  const error = useUiStore((state) => state.error);
  const setError = useUiStore((state) => state.setError);

  if (!error) {
    return null;
  }

  const handleDismiss = () => {
    setError(null);
  };

  return (
    <div className="error-display" role="alert" aria-live="assertive">
      <div className="error-display__container">
        <div className="error-display__icon">
          <svg
            className="error-display__icon-svg"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
            <path d="M12 8v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="16" r="1" fill="currentColor" />
          </svg>
        </div>

        <div className="error-display__content">
          <h3 className="error-display__title">Something Went Wrong</h3>
          <p className="error-display__message">{error}</p>
        </div>

        <button
          className="error-display__dismiss"
          onClick={handleDismiss}
          aria-label="Dismiss error"
        >
          <svg
            className="error-display__dismiss-icon"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M18 6L6 18M6 6l12 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

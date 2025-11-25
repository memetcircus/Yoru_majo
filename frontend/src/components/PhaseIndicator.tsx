import React from 'react';
import { RoundPhase } from '../types/session.types';
import './PhaseIndicator.css';

export interface PhaseIndicatorProps {
  phase: RoundPhase;
}

/**
 * PhaseIndicator component for displaying current phase badge.
 * Shows "FEAR" or "CLOSER" with appropriate styling.
 * 
 * Requirements: 2.4
 */
export const PhaseIndicator: React.FC<PhaseIndicatorProps> = ({ phase }) => {
  // Don't show indicator when round is complete
  if (phase === 'complete') {
    return null;
  }

  const phaseText = phase === 'fear' ? 'FEAR' : 'CLOSER';
  const phaseClass = `phase-indicator phase-indicator--${phase}`;

  return (
    <div className={phaseClass} role="status" aria-live="polite">
      <div className="phase-indicator__inner">
        <span className="phase-indicator__text">{phaseText}</span>
      </div>
    </div>
  );
};

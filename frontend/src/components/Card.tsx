import React, { useState, useCallback, useRef, useEffect } from 'react';
import { RoundPhase } from '../types/session.types';
import { audioService } from '../services/audio.service';
import './Card.css';

export interface CardProps {
  cardId: string;
  isSelected: boolean;
  isLocked: boolean;
  phase: RoundPhase;
  onHover: () => void;
  onClick: () => void;
}

/**
 * Card component for displaying face cards in the mirror ritual.
 * Handles hover, selection, and locked states with appropriate animations.
 * 
 * Performance optimizations:
 * - Debounced hover events (150ms) to reduce audio/effect spam
 * - will-change CSS hints for smooth 60fps animations
 * 
 * Requirements: 2.2, 2.7, 2.8
 */
export const Card: React.FC<CardProps> = ({
  cardId,
  isSelected,
  isLocked,
  phase,
  onHover,
  onClick,
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const [selectionPhase, setSelectionPhase] = useState<RoundPhase>(phase); // Freeze phase at selection time
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  // Debounced hover handler to prevent audio/effect spam
  const handleMouseEnter = useCallback(() => {
    if (!isLocked) {
      setIsHovering(true);
      
      // Clear any existing timeout
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      
      // Debounce hover callback by 150ms
      hoverTimeoutRef.current = setTimeout(() => {
        onHover();
      }, 150);
    }
  }, [isLocked, onHover]);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    
    // Cancel pending hover callback if user leaves quickly
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const handleClick = useCallback(async () => {
    if (!isLocked && !isSelected) {
      // Play mirror tap SFX (fire and forget)
      try {
        // Path is relative to /assets/audio/ (handled by audioService.getAudioPath)
        audioService.playSfx('sfx/sfx_card_flash_01.mp3');
      } catch (err) {
        console.warn('[Card] Failed to play mirror tap SFX:', err);
      }
      
      // Freeze the current phase for this card's flash effect
      setSelectionPhase(phase);
      onClick();
    }
  }, [isLocked, isSelected, phase, onClick]);

  // Keyboard navigation support
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // Enter or Space to select card
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!isLocked && !isSelected) {
        onClick();
      }
    }
  }, [isLocked, isSelected, onClick]);

  // Build CSS classes based on state
  const cardClasses = [
    'card',
    isHovering && !isLocked && !isSelected ? 'card--hover' : '',
    isSelected ? 'card--selected' : '',
    isLocked ? 'card--locked' : '',
    isSelected && phase === 'fear' ? 'card--fear-selected' : '',
    isSelected && phase === 'closer' ? 'card--closer-selected' : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Get card image path
  const cardImagePath = `/assets/cards/${cardId}.png`;

  return (
    <div
      className={cardClasses}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={isLocked ? -1 : 0}
      aria-label={`Card ${cardId}${isSelected ? ', selected' : ''}${isLocked ? ', locked' : ''}`}
      aria-disabled={isLocked}
      aria-pressed={isSelected}
      aria-describedby={`card-${cardId}-description`}
    >
      {/* Screen reader description */}
      <span id={`card-${cardId}-description`} className="sr-only">
        {phase === 'fear' ? 'Select if this face represents a fear' : 'Select if you would let this face closer'}
      </span>
      <div className="card__inner">
        <img
          src={cardImagePath}
          alt={`Card ${cardId}`}
          className="card__image"
          draggable={false}
          loading="eager"
        />
        
        {/* Flash effect overlay for selection - use frozen phase */}
        {isSelected && (
          <div className={`card__flash card__flash--${selectionPhase}`} />
        )}
        
        {/* Spark trail effect for selection - use frozen phase */}
        {isSelected && (
          <div className={`card__spark card__spark--${selectionPhase}`} />
        )}
      </div>
    </div>
  );
};

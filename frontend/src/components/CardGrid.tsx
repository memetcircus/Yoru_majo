import React from 'react';
import { Card } from './Card';
import { RoundPhase } from '../types/session.types';
import './CardGrid.css';

export interface CardGridProps {
  cardIds: string[];
  selectedCards: string[];
  lockedCards: string[];
  phase: RoundPhase;
  onCardHover: (cardId: string) => void;
  onCardClick: (cardId: string) => void;
}

/**
 * CardGrid component for displaying 4×2 grid of cards in the mirror ritual.
 * Handles responsive layout and passes hover/click handlers to individual cards.
 * 
 * Requirements: 2.1, 10.1, 10.2, 10.3
 */
export const CardGrid: React.FC<CardGridProps> = ({
  cardIds,
  selectedCards,
  lockedCards,
  phase,
  onCardHover,
  onCardClick,
}) => {
  // Ensure we have exactly 8 cards (skip warning during initial load)
  if (cardIds.length > 0 && cardIds.length !== 8) {
    console.warn(`CardGrid expects 8 cards, received ${cardIds.length}`);
  }

  return (
    <div className="card-grid" role="grid" aria-label="Card selection grid">
      <div className="card-grid__container">
        {cardIds.map((cardId, index) => (
          <div
            key={cardId}
            className="card-grid__cell"
            role="gridcell"
            aria-colindex={(index % 4) + 1}
            aria-rowindex={Math.floor(index / 4) + 1}
          >
            <Card
              cardId={cardId}
              isSelected={selectedCards.includes(cardId)}
              isLocked={lockedCards.includes(cardId)}
              phase={phase}
              onHover={() => onCardHover(cardId)}
              onClick={() => onCardClick(cardId)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

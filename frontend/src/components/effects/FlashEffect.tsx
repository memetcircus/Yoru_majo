import React, { useEffect, useState } from 'react';
import './FlashEffect.css';

export type FlashType = 'flash_center' | 'flash_ring' | 'flash_blast';

export interface FlashEffectProps {
  type: FlashType;
  onComplete?: () => void;
  duration?: number; // milliseconds
}

/**
 * FlashEffect component for visual flash effects.
 * Supports flash_center (fear), flash_ring (closer), and flash_blast (round complete).
 * 
 * Requirements: 7.2, 7.3, 7.4
 */
export const FlashEffect: React.FC<FlashEffectProps> = ({
  type,
  onComplete,
  duration = 800,
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`flash-effect flash-effect--${type}`}
      style={{ animationDuration: `${duration}ms` }}
      aria-hidden="true"
    />
  );
};

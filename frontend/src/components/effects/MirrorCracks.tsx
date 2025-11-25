import React, { useEffect, useState } from 'react';
import './MirrorCracks.css';

export interface MirrorCracksProps {
  onComplete?: () => void;
  duration?: number; // milliseconds
}

/**
 * MirrorCracks component for animated cracks overlay during omen display.
 * Micro-cracks spread across the mirror surface.
 * 
 * Requirements: 7.5
 */
export const MirrorCracks: React.FC<MirrorCracksProps> = ({
  onComplete,
  duration = 2000,
}) => {
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnimating(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  return (
    <div
      className={`mirror-cracks ${isAnimating ? 'mirror-cracks--animating' : ''}`}
      style={{ animationDuration: `${duration}ms` }}
      aria-hidden="true"
    >
      {/* Multiple crack lines radiating from center */}
      <svg className="mirror-cracks__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <line
          className="mirror-cracks__line mirror-cracks__line--1"
          x1="50" y1="50" x2="80" y2="20"
          strokeDasharray="30"
          strokeDashoffset="30"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--2"
          x1="50" y1="50" x2="90" y2="60"
          strokeDasharray="40"
          strokeDashoffset="40"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--3"
          x1="50" y1="50" x2="70" y2="85"
          strokeDasharray="35"
          strokeDashoffset="35"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--4"
          x1="50" y1="50" x2="20" y2="75"
          strokeDasharray="30"
          strokeDashoffset="30"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--5"
          x1="50" y1="50" x2="10" y2="40"
          strokeDasharray="40"
          strokeDashoffset="40"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--6"
          x1="50" y1="50" x2="30" y2="15"
          strokeDasharray="35"
          strokeDashoffset="35"
        />
        
        {/* Secondary cracks branching off */}
        <line
          className="mirror-cracks__line mirror-cracks__line--7"
          x1="65" y1="35" x2="85" y2="10"
          strokeDasharray="20"
          strokeDashoffset="20"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--8"
          x1="70" y1="67" x2="95" y2="75"
          strokeDasharray="25"
          strokeDashoffset="25"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--9"
          x1="35" y1="62" x2="15" y2="90"
          strokeDasharray="28"
          strokeDashoffset="28"
        />
        <line
          className="mirror-cracks__line mirror-cracks__line--10"
          x1="40" y1="32" x2="20" y2="5"
          strokeDasharray="27"
          strokeDashoffset="27"
        />
      </svg>
      
      {/* Shatter effect overlay */}
      <div className="mirror-cracks__shatter" />
    </div>
  );
};

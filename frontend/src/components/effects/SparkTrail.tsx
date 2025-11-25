import React, { useEffect, useState } from 'react';
import './SparkTrail.css';

export type SparkType = 'spark_trail' | 'spark_trail_reverse';

export interface SparkTrailProps {
  type: SparkType;
  onComplete?: () => void;
  duration?: number; // milliseconds
}

/**
 * SparkTrail component for spark trail effects.
 * Supports spark_trail (fear) and spark_trail_reverse (closer).
 * 
 * Requirements: 7.2, 7.3
 */
export const SparkTrail: React.FC<SparkTrailProps> = ({
  type,
  onComplete,
  duration = 600,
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
      className={`spark-trail spark-trail--${type}`}
      style={{ animationDuration: `${duration}ms` }}
      aria-hidden="true"
    >
      {/* Multiple spark particles for trail effect */}
      <div className="spark-trail__particle spark-trail__particle--1" />
      <div className="spark-trail__particle spark-trail__particle--2" />
      <div className="spark-trail__particle spark-trail__particle--3" />
      <div className="spark-trail__particle spark-trail__particle--4" />
      <div className="spark-trail__particle spark-trail__particle--5" />
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import './BreathingFog.css';

export interface BreathingFogProps {
  intensity?: number; // 0.1 to 0.35
  cycleSeconds?: number; // 6 to 10
}

/**
 * BreathingFog component for animated fog overlay on mirror round screen.
 * Cycles opacity to create a breathing effect.
 * 
 * Requirements: 7.1
 */
export const BreathingFog: React.FC<BreathingFogProps> = ({
  intensity = 0.35,
  cycleSeconds = 8,
}) => {
  const [currentOpacity, setCurrentOpacity] = useState(0.1);

  useEffect(() => {
    const minOpacity = 0.1;
    const maxOpacity = intensity;
    const cycleDuration = cycleSeconds * 1000; // Convert to milliseconds
    const frameRate = 60; // 60 FPS
    const frameDuration = 1000 / frameRate;
    const totalFrames = cycleDuration / frameDuration;

    let frame = 0;
    let direction = 1; // 1 for increasing, -1 for decreasing

    const animate = () => {
      // Calculate progress through the cycle (0 to 1)
      const progress = frame / totalFrames;
      
      // Use sine wave for smooth breathing effect
      const sineProgress = Math.sin(progress * Math.PI * 2);
      
      // Map sine wave (-1 to 1) to opacity range (minOpacity to maxOpacity)
      const opacity = minOpacity + ((sineProgress + 1) / 2) * (maxOpacity - minOpacity);
      
      setCurrentOpacity(opacity);

      // Increment frame
      frame = (frame + 1) % totalFrames;
    };

    const intervalId = setInterval(animate, frameDuration);

    return () => clearInterval(intervalId);
  }, [intensity, cycleSeconds]);

  return (
    <div
      className="breathing-fog"
      style={{
        opacity: currentOpacity,
        animationDuration: `${cycleSeconds}s`,
      }}
      aria-hidden="true"
    >
      <div className="breathing-fog__layer breathing-fog__layer--1" />
      <div className="breathing-fog__layer breathing-fog__layer--2" />
      <div className="breathing-fog__layer breathing-fog__layer--3" />
    </div>
  );
};

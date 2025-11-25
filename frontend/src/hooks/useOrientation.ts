import { useState, useEffect } from 'react';

/**
 * Hook to detect and handle screen orientation changes
 * Requirement 10.4: Re-layout components on orientation change
 */
export type Orientation = 'portrait' | 'landscape';

export interface OrientationState {
  orientation: Orientation;
  angle: number;
}

export function useOrientation(): OrientationState {
  const getOrientation = (): OrientationState => {
    // Check if screen.orientation API is available
    if (window.screen?.orientation) {
      const type = window.screen.orientation.type;
      const angle = window.screen.orientation.angle;
      
      return {
        orientation: type.includes('portrait') ? 'portrait' : 'landscape',
        angle,
      };
    }
    
    // Fallback to window dimensions
    const isPortrait = window.innerHeight > window.innerWidth;
    return {
      orientation: isPortrait ? 'portrait' : 'landscape',
      angle: isPortrait ? 0 : 90,
    };
  };

  const [orientationState, setOrientationState] = useState<OrientationState>(getOrientation);

  useEffect(() => {
    const handleOrientationChange = () => {
      const newOrientation = getOrientation();
      console.log('[useOrientation] Orientation changed:', newOrientation);
      setOrientationState(newOrientation);
    };

    // Listen for orientation change events
    if (window.screen?.orientation) {
      window.screen.orientation.addEventListener('change', handleOrientationChange);
    }

    // Also listen for resize as a fallback
    window.addEventListener('resize', handleOrientationChange);

    return () => {
      if (window.screen?.orientation) {
        window.screen.orientation.removeEventListener('change', handleOrientationChange);
      }
      window.removeEventListener('resize', handleOrientationChange);
    };
  }, []);

  return orientationState;
}

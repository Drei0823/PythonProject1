import { useState, useEffect } from 'react';

export type Orientation = 'portrait' | 'landscape';

export interface ScreenSize {
  width: number;
  height: number;
  orientation: Orientation;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

export const useOrientation = () => {
  const [screenSize, setScreenSize] = useState<ScreenSize>(() => {
    if (typeof window !== 'undefined') {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const orientation: Orientation = height > width ? 'portrait' : 'landscape';
      return {
        width,
        height,
        orientation,
        isMobile: width < 640,
        isTablet: width >= 640 && width < 1024,
        isDesktop: width >= 1024,
      };
    }
    return {
      width: 0,
      height: 0,
      orientation: 'portrait',
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    };
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const orientation: Orientation = height > width ? 'portrait' : 'landscape';
      
      setScreenSize({
        width,
        height,
        orientation,
        isMobile: width < 640,
        isTablet: width >= 640 && width < 1024,
        isDesktop: width >= 1024,
      });
    };

    // Initial check
    handleResize();

    // Listen for resize events
    window.addEventListener('resize', handleResize);
    
    // Listen for orientationchange events (mobile devices)
    window.addEventListener('orientationchange', handleResize);

    // Also listen for screen orientation API if available
    if (screen.orientation) {
      screen.orientation.addEventListener('change', handleResize);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      if (screen.orientation) {
        screen.orientation.removeEventListener('change', handleResize);
      }
    };
  }, []);

  return screenSize;
};


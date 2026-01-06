import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for managing animations
 */
export function useAnimation(initialValue = 0) {
  const [value, setValue] = useState(initialValue);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  const stop = useCallback(() => {
    setIsAnimating(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const start = useCallback((animationFn, duration = 1000) => {
    stop();
    setIsAnimating(true);
    startTimeRef.current = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      const newValue = animationFn(progress);
      setValue(newValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [stop]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return { value, setValue, isAnimating, start, stop };
}

/**
 * Custom hook for continuous time-based animations
 */
export function useTimeAnimation(speed = 1) {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const lastTimeRef = useRef(null);
  const animationRef = useRef(null);

  const start = useCallback(() => {
    setIsRunning(true);
    lastTimeRef.current = performance.now();

    const animate = (currentTime) => {
      if (lastTimeRef.current) {
        const delta = (currentTime - lastTimeRef.current) / 1000; // Convert to seconds
        setTime(t => t + delta * speed);
      }
      lastTimeRef.current = currentTime;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [speed]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    lastTimeRef.current = null;
  }, []);

  const reset = useCallback(() => {
    setTime(0);
  }, []);

  useEffect(() => {
    if (isRunning) {
      const animate = (currentTime) => {
        if (lastTimeRef.current) {
          const delta = (currentTime - lastTimeRef.current) / 1000;
          setTime(t => t + delta * speed);
        }
        lastTimeRef.current = currentTime;
        animationRef.current = requestAnimationFrame(animate);
      };

      lastTimeRef.current = performance.now();
      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, speed]);

  return { time, isRunning, start, stop, reset };
}

/**
 * Custom hook for oscillating animations
 */
export function useOscillator(min, max, period = 2000) {
  const [value, setValue] = useState(min);
  const [isRunning, setIsRunning] = useState(false);
  const startTimeRef = useRef(null);
  const animationRef = useRef(null);

  const start = useCallback(() => {
    setIsRunning(true);
    startTimeRef.current = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTimeRef.current;
      const phase = (elapsed % period) / period;
      const t = Math.sin(phase * 2 * Math.PI) * 0.5 + 0.5; // 0 to 1 oscillation
      setValue(min + (max - min) * t);

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [min, max, period]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return { value, isRunning, start, stop };
}

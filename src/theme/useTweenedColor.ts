import {useEffect, useRef, useState} from 'react';
import {mixColors} from './heroTheme';

const STEPS = 8;

/**
 * Eases a colour towards `target` in a handful of steps. Theme colours feed
 * CSS variables for the whole tree, so this deliberately re-renders only ~8
 * times per change instead of every frame: smooth enough to read as a fade,
 * cheap enough not to cost scroll or carousel performance.
 */
export const useTweenedColor = (target: string, duration = 520): string => {
  const [color, setColor] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    if (current.current === target) {
      return;
    }
    const from = current.current;
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      const t = step / STEPS;
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = step >= STEPS ? target : mixColors(from, target, eased);
      current.current = next;
      setColor(next);
      if (step >= STEPS) {
        clearInterval(timer);
      }
    }, duration / STEPS);
    return () => clearInterval(timer);
  }, [target, duration]);

  return color;
};

import { useScroll, useTransform } from 'motion/react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { openResume } from './resume.js';

export const EASE = [0.2, 0.8, 0.2, 1];

/** Soft exponential ease-out used by every reveal on the page. */
export const EASE_OUT = [0.22, 1, 0.36, 1];

export const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

/** Click handler that opens the printable résumé and tells the visitor what happened. */
export function useOpenResume() {
  const toast = useToast();
  return useCallback(() => {
    if (openResume()) toast('Résumé ready — save it as PDF from the print dialog');
    else toast('Allow pop-ups to open your résumé');
  }, [toast]);
}

/** Live clock string for a time zone, ticking every second. */
export function useClock(timeZone) {
  // Starts empty so the pre-rendered HTML and the first browser render agree;
  // the real time appears as soon as the page is running.
  const [now, setNow] = useState(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (!now) return '--:--:--';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);
}

/**
 * Moves an element by `distance` across the time its `target` crosses the
 * screen — a background drifting slower than the page around it.
 */
export function useParallax(target, distance, offset = ['start end', 'end start']) {
  const { scrollYProgress } = useScroll({ target, offset });
  return useTransform(scrollYProgress, [0, 1], distance);
}

/**
 * 0 → 1 progress through a pinned (sticky) section: 0 when its top reaches
 * the top of the screen, 1 when its bottom reaches the bottom.
 */
export function usePinProgress(target) {
  return useScroll({ target, offset: ['start start', 'end end'] }).scrollYProgress;
}

/** Linear map of `value` through matching `input`/`output` stops (numbers or "12%"-style strings). */
function mapRange(value, input, output) {
  const unit = typeof output[0] === 'string' ? output[0].replace(/^-?[\d.]+/, '') : '';
  const out = output.map((stop) => parseFloat(stop));
  let i = 1;
  while (i < input.length - 1 && value > input[i]) i += 1;
  const [a, b] = [input[i - 1], input[i]];
  const t = b === a ? 1 : Math.min(1, Math.max(0, (value - a) / (b - a)));
  const result = out[i - 1] + (out[i] - out[i - 1]) * t;
  return unit ? `${result}${unit}` : result;
}

/**
 * Scroll-linked value computed on the main thread. Motion would otherwise
 * hand a plain `useTransform(progress, input, output)` to the browser's scroll
 * timeline, which mis-places the stops inside pinned (sticky) sections.
 */
export function useRange(progress, input, output) {
  return useTransform(progress, (value) => mapRange(value, input, output));
}

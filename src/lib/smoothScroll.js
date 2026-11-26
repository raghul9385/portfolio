import Lenis from 'lenis';

/**
 * Smooth, inertial page scrolling (Lenis) with the same settings as
 * polpharmabiologics.com: each frame the page closes 5% of the gap to where
 * the wheel asked it to be (`lerp`), which gives the long, heavy glide.
 * It still drives the native scroll position, so scroll-linked animations
 * and IntersectionObservers keep working. Skipped for reduced motion.
 */
let lenis = null;

export const SCROLL_OFFSET = -88; // keeps section tops clear of the fixed nav

export function startSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;

  lenis = new Lenis({
    lerp: 0.05,
    wheelMultiplier: 1.2,
    anchors: { offset: SCROLL_OFFSET },
    allowNestedScroll: true, // menus and thumbnail strips scroll on their own
    autoRaf: true,
  });
  return lenis;
}

/** Freezes the page under an overlay (menu, photo viewer). */
export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();

/** Glides the page to `y` px (through Lenis when it runs, natively otherwise). */
export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

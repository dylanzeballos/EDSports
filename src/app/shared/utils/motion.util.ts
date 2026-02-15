/**
 * Motion System Utilities
 * Provides standardized easing curves, durations, and helper functions
 * for animations across the application. Respects prefers-reduced-motion.
 */

export const MOTION = {
  // Easing curves inspired by GTA6/InfoJobs style
  easing: {
    // Smooth, professional easing
    standard: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
    // Punchy, attention-grabbing (accelerate out)
    decelerate: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
    // Quick start, smooth finish (decelerate)
    accelerate: 'cubic-bezier(0.4, 0.0, 1, 1)',
    // Bouncy, playful
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    // Sharp, immediate
    sharp: 'cubic-bezier(0.4, 0.0, 0.6, 1)',
  },

  // Duration scales (in milliseconds)
  duration: {
    instant: 100,
    fast: 200,
    normal: 300,
    slow: 500,
    verySlow: 700,
  },

  // Stagger delays for sequential animations
  stagger: {
    short: 50,
    medium: 100,
    long: 150,
  },
} as const;

/**
 * Checks if user prefers reduced motion
 */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Returns duration adjusted for prefers-reduced-motion
 * If user prefers reduced motion, returns instant duration
 */
export function getMotionDuration(duration: number): number {
  return prefersReducedMotion() ? MOTION.duration.instant : duration;
}

/**
 * Returns easing adjusted for prefers-reduced-motion
 * If user prefers reduced motion, returns linear easing
 */
export function getMotionEasing(easing: string): string {
  return prefersReducedMotion() ? 'linear' : easing;
}

/**
 * CSS custom properties for motion
 * Apply these to :root in your global styles
 */
export const MOTION_CSS_VARS = `
  --motion-easing-standard: ${MOTION.easing.standard};
  --motion-easing-decelerate: ${MOTION.easing.decelerate};
  --motion-easing-accelerate: ${MOTION.easing.accelerate};
  --motion-easing-bounce: ${MOTION.easing.bounce};
  --motion-easing-sharp: ${MOTION.easing.sharp};

  --motion-duration-instant: ${MOTION.duration.instant}ms;
  --motion-duration-fast: ${MOTION.duration.fast}ms;
  --motion-duration-normal: ${MOTION.duration.normal}ms;
  --motion-duration-slow: ${MOTION.duration.slow}ms;
  --motion-duration-very-slow: ${MOTION.duration.verySlow}ms;

  @media (prefers-reduced-motion: reduce) {
    --motion-duration-instant: 0ms;
    --motion-duration-fast: 0ms;
    --motion-duration-normal: 0ms;
    --motion-duration-slow: 0ms;
    --motion-duration-very-slow: 0ms;
  }
`;

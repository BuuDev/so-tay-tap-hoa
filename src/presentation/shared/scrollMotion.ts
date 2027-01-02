/**
 * How the page travels to a part of itself: at once for whoever asked their phone for less motion, and at once to a
 * part more than a screen away, where the way there is only a blur to sit through.
 */
export function scrollMotion(to?: Element): ScrollBehavior {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'auto'
  return to && Math.abs(to.getBoundingClientRect().top) > window.innerHeight ? 'auto' : 'smooth'
}

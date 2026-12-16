/**
 * A single rAF-throttled scroll subscription shared by every module that
 * reacts to page scroll (chrome, hero parallax, reveal sweep), so the page
 * carries one scroll listener instead of one per feature.
 */

type ScrollHandler = (scrollY: number) => void;

const handlers = new Set<ScrollHandler>();
let listening = false;
let ticking = false;

function dispatch(): void {
  const y = window.scrollY;
  handlers.forEach((handler) => handler(y));
}

export function onScroll(handler: ScrollHandler): void {
  handlers.add(handler);
  if (!listening) {
    listening = true;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(() => {
            dispatch();
            ticking = false;
          });
        }
      },
      { passive: true },
    );
  }
  // Run once immediately so initial state (nav, counter, parallax) is
  // correct on load, including when the browser restores a scroll position.
  handler(window.scrollY);
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

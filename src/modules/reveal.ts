import { all } from '../lib/dom';
import { onScroll } from '../lib/scroll';

/**
 * Reveal-on-scroll for the `.rv` blocks: fade and rise as they enter.
 *
 * An IntersectionObserver does the real work. Two fallbacks keep the
 * guarantee that no block can stay invisible: a scroll sweep reveals
 * anything at or above the fold line (covers fast jumps and anchor
 * landings), and a short timer reveals everything outright — a visitor
 * who never scrolls, or a screenshot capture, still sees the full page.
 */

export function initReveal(): void {
  const blocks = all<HTMLElement>('.rv');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px 18% 0px' },
  );
  blocks.forEach((block) => observer.observe(block));

  function sweep(): void {
    const fold = window.innerHeight * 0.96;
    blocks.forEach((block) => {
      if (!block.classList.contains('in') && block.getBoundingClientRect().top < fold) {
        block.classList.add('in');
        observer.unobserve(block);
      }
    });
  }
  onScroll(sweep);

  window.setTimeout(() => {
    blocks.forEach((block) => {
      block.classList.add('in');
      observer.unobserve(block);
    });
  }, 1400);
}

import { all, el } from '../lib/dom';
import { onScroll, prefersReducedMotion } from '../lib/scroll';

/**
 * The layered hero.
 *
 * One photograph is stacked twice: the back layer carries the sky, the
 * front layer is clipped to the shoreline, and the word RIVIERA — plus
 * its blurred, flipped reflection — sits between them. Scrolling drifts
 * the layers at different rates; on desktop the pointer drifts them too.
 *
 * The glowing lantern on the house is a portal: clicking it scales the
 * whole stage 6× toward the lantern (the CSS transition does the work)
 * and lands the visitor at the top of the walk.
 */

export function initHero(): void {
  const reduced = prefersReducedMotion();
  const hero = all<HTMLElement>('.hero')[0];
  const back = el<HTMLImageElement>('heroBack');
  const front = el<HTMLImageElement>('heroFront');
  const word = el<HTMLDivElement>('heroWord');
  const lantern = el<HTMLButtonElement>('lantern');

  /* Scroll parallax: the shoreline travels fastest, the sky slowest. */
  if (!reduced) {
    onScroll((y) => {
      if (y < window.innerHeight * 1.2) {
        back.style.transform = `translateY(${y * 0.12}px)`;
        front.style.transform = `translateY(${y * 0.28}px)`;
        word.style.transform = `translateY(${y * 0.2}px)`;
      }
    });

    /* Pointer drift uses the independent `translate` property so it never
       fights the scroll-driven `transform` above. */
    if (window.matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('mousemove', (event) => {
        const dx = event.clientX / window.innerWidth - 0.5;
        const dy = event.clientY / window.innerHeight - 0.5;
        word.style.translate = `${dx * -14}px ${dy * -8}px`;
        back.style.translate = `${dx * 8}px ${dy * 5}px`;
      });
    }
  }

  /* The lantern portal. */
  lantern.addEventListener('click', () => {
    const walk = el<HTMLElement>('walk');
    if (reduced) {
      walk.scrollIntoView();
      return;
    }
    hero.classList.add('zooming');
    window.setTimeout(() => {
      window.scrollTo({ top: walk.offsetTop, behavior: 'instant' });
      window.setTimeout(() => hero.classList.remove('zooming'), 350);
    }, 1250);
  });
}

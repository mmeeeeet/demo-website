import { LEVELS } from '../data/content';
import { all, el } from '../lib/dom';
import { prefersReducedMotion } from '../lib/scroll';

/**
 * The levels explorer. Hovering, focusing or tapping a level swaps the
 * photograph, caption and facts with a short crossfade —
 * the house "answers" without a page change.
 */

export function initLevels(): void {
  const reduced = prefersReducedMotion();
  const image = el<HTMLImageElement>('levelImg');
  const caption = el<HTMLElement>('levelCap');
  const floorSpace = el<HTMLElement>('levelSqm');
  const sleeps = el<HTMLElement>('levelSleeps');
  const price = el<HTMLElement>('levelPrice');
  const buttons = all<HTMLButtonElement>('.level-btn');

  function setLevel(index: number): void {
    const level = LEVELS[index];
    buttons.forEach((button, j) => {
      button.classList.toggle('active', j === index);
      button.setAttribute('aria-selected', String(j === index));
    });

    image.style.opacity = '0';
    window.setTimeout(
      () => {
        image.src = level.image;
        image.alt = level.alt;
        caption.textContent = level.caption;
        floorSpace.textContent = level.floorSpace;
        sleeps.textContent = level.sleeps;
        price.textContent = `$${level.pricePerNight}`;
        image.style.opacity = '1';
      },
      reduced ? 0 : 220,
    );
  }

  buttons.forEach((button) => {
    const index = Number(button.dataset.level);
    button.addEventListener('mouseenter', () => setLevel(index));
    button.addEventListener('click', () => setLevel(index));
    button.addEventListener('focus', () => setLevel(index));
  });
}

import { el } from '../lib/dom';
import { clamp } from '../lib/math';
import { onScroll } from '../lib/scroll';

/**
 * Fixed chrome: the top progress line, the condensing navigation bar and
 * the "Scène NNN / 640" counter. All three are pure functions of the
 * page's overall scroll fraction.
 */

const TOTAL_SCENES = 640;

export function initChrome(): void {
  const nav = el<HTMLElement>('topnav');
  const line = el<HTMLDivElement>('progressLine');
  const sceneNum = el<HTMLElement>('sceneNum');

  onScroll((y) => {
    nav.classList.toggle('scrolled', y > 40);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = max > 0 ? y / max : 0;

    line.style.width = `${(fraction * 100).toFixed(2)}%`;

    const scene = clamp(Math.round(fraction * TOTAL_SCENES), 1, TOTAL_SCENES);
    sceneNum.textContent = String(scene).padStart(3, '0');
  });
}

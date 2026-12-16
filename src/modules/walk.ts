import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { all, el } from '../lib/dom';
import { clamp, smoothstep } from '../lib/math';
import { prefersReducedMotion } from '../lib/scroll';

gsap.registerPlugin(ScrollTrigger);

/**
 * The walk — a scroll camera, not a slideshow.
 *
 * The section is 520vh tall with a sticky stage. GSAP's ScrollTrigger
 * scrubs the section's scroll progress (0 → 1); each room then derives
 * its own state from `t`, its position relative to the camera:
 *
 *   t < 0   travelling in — the room dollies from a deep zoom (1.22×)
 *           down to rest while fading in over the room below it
 *   t ≥ 0   arrived — a slow push-in (1.02× → 1.09×) while the next
 *           room travels over it; the room's title fades in only once
 *           the camera "stops", and out again as we leave
 *
 * Roughly seventy percent of each room's scroll is travel, thirty
 * percent is the hold where the title is readable.
 */

interface Room {
  slide: HTMLElement;
  image: HTMLImageElement;
  copy: HTMLElement;
}

export function initWalk(): void {
  const reduced = prefersReducedMotion();
  const walk = el<HTMLElement>('walk');
  const head = el<HTMLDivElement>('walkHead');
  const railButtons = all<HTMLButtonElement>('.walk-rail button');

  const rooms: Room[] = all<HTMLDivElement>('.walk-slide').map((slide) => ({
    slide,
    image: slide.querySelector<HTMLImageElement>('img')!,
    copy: slide.querySelector<HTMLElement>('.walk-copy')!,
  }));

  function render(progress: number): void {
    const segment = progress * rooms.length;
    head.style.opacity = progress < 0.04 ? '1' : '0';

    rooms.forEach((room, i) => {
      const t = segment - i;
      if (t <= -1 || t >= 1.6) {
        room.slide.style.opacity = '0';
        room.slide.style.zIndex = '1';
        return;
      }

      let opacity: number;
      let scale: number;
      if (t < 0) {
        const k = t + 1;
        opacity = smoothstep(0.15, 0.95, k);
        scale = 1.22 - 0.2 * k;
        room.slide.style.zIndex = String(10 + i);
      } else {
        opacity = 1;
        scale = 1.02 + 0.07 * t;
        room.slide.style.zIndex = String(i);
      }
      room.slide.style.opacity = String(opacity);
      room.image.style.transform = `scale(${scale.toFixed(4)})`;

      /* The title holds still: in once the camera stops, out as we leave.
         The last room has nowhere to leave to, so its title stays. */
      let titleIn = smoothstep(0.08, 0.3, t);
      if (i < rooms.length - 1) titleIn *= 1 - smoothstep(0.82, 0.99, t);
      const held = clamp(titleIn, 0, 1);
      room.copy.style.opacity = String(held);
      room.copy.style.transform = `translateY(${(1 - held) * 18}px)`;
    });

    const active = Math.min(rooms.length - 1, Math.floor(segment + 0.35));
    railButtons.forEach((button, j) => button.classList.toggle('active', j === active));
  }

  ScrollTrigger.create({
    trigger: walk,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => render(self.progress),
  });
  render(0);

  /* Rail: jump straight to a room's hold point. */
  railButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const i = Number(button.dataset.goto);
      const total = walk.offsetHeight - window.innerHeight;
      const target = walk.offsetTop + (total * (i + 0.45)) / rooms.length;
      window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  el<HTMLButtonElement>('backToLake').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
}

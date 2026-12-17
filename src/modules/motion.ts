import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { all } from '../lib/dom';
import { prefersReducedMotion } from '../lib/scroll';

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP motion: letter builds, lock-in, pin.
 *
 * The hero word RIVIERA builds in letter by letter on load, its blurred
 * reflection in sync; every section headline (`.split-head`) builds the
 * same way as it scrolls in, with the gold hairline beneath it drawing
 * as it locks into place. Headlines settle with a scrubbed lock-in,
 * level and tier cards rise-and-settle in stagger, the terrace photo
 * drifts in parallax, and on desktop the manifesto headline pins
 * briefly before releasing into the walk.
 *
 * The letter builds are played by IntersectionObserver — the driver
 * that works in every viewer; ScrollTrigger only adds the scrub settle
 * and the pin on top. Mobile and in-app viewers keep the safe observer
 * path, and safety timers guarantee no headline or card can be left
 * unbuilt if a viewer swallows events.
 */

/**
 * SplitText-style letter split, hand-rolled: each word becomes an
 * aria-hidden run of masked characters (the mask clips the rise, its
 * padding leaves room for descenders), while the element itself keeps
 * its full text as an aria-label. Element children (an <em> inside a
 * headline) are recursed into, so emphasis survives the split.
 */
function splitLetters(element: HTMLElement): HTMLElement[] {
  const label = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
  element.setAttribute('aria-label', label);

  function buildWord(word: string): HTMLSpanElement {
    const wrap = document.createElement('span');
    wrap.className = 'word';
    wrap.setAttribute('aria-hidden', 'true');
    word.split('').forEach((character) => {
      const mask = document.createElement('span');
      mask.className = 'mask';
      const char = document.createElement('span');
      char.className = 'char';
      char.textContent = character;
      mask.appendChild(char);
      wrap.appendChild(mask);
    });
    return wrap;
  }

  function process(parent: Node): void {
    Array.from(parent.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        (node.textContent ?? '').split(' ').forEach((word, idx, arr) => {
          if (word.length) frag.appendChild(buildWord(word));
          if (idx < arr.length - 1) frag.appendChild(document.createTextNode(' '));
        });
        parent.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        process(node);
      }
    });
  }

  process(element);
  return Array.from(element.querySelectorAll<HTMLElement>('.char'));
}

export function initMotion(): void {
  if (prefersReducedMotion()) return;

  try {
    /* Hero word builds on load, reflection in sync. */
    const heroChars = splitLetters(all<HTMLElement>('.hero-word')[0]);
    const reflectionChars = splitLetters(all<HTMLElement>('.hero-reflection')[0]);
    gsap.set([heroChars, reflectionChars], { yPercent: 120 });
    const heroTimeline = gsap.timeline({ delay: 0.15, defaults: { ease: 'power4.out' } });
    heroTimeline
      .from('.hero-top-note', { opacity: 0, y: -12, duration: 0.9 }, 0)
      .to(heroChars, { yPercent: 0, duration: 1.3, stagger: 0.055 }, 0.05)
      .to(reflectionChars, { yPercent: 0, duration: 1.3, stagger: 0.055 }, 0.05)
      .from('.hero-bottom', { opacity: 0, y: 24, duration: 1 }, 0.55)
      .from('.lantern, .lantern-tip', { opacity: 0, duration: 0.9 }, 0.8);

    /* Section headlines build on scroll — played by IntersectionObserver,
       ScrollTrigger only adds the scrub settle on top. */
    interface Headline {
      head: HTMLElement;
      play: () => void;
    }
    const headlines: Headline[] = [];
    all<HTMLElement>('.split-head').forEach((head) => {
      const chars = splitLetters(head);
      head.classList.remove('rv');
      head.style.opacity = '1';
      head.style.transform = 'none';
      gsap.set(chars, { yPercent: 120, rotate: 3 });
      const sibling = head.nextElementSibling;
      const lineEl =
        sibling && sibling.classList.contains('head-line') ? (sibling as HTMLElement) : null;
      if (lineEl) gsap.set(lineEl, { scaleX: 0 });
      let played = false;
      headlines.push({
        head,
        play: () => {
          if (played) return;
          played = true;
          gsap.to(chars, { yPercent: 0, rotate: 0, duration: 1.1, ease: 'power4.out', stagger: 0.016 });
          if (lineEl) {
            gsap.to(lineEl, { scaleX: 1, duration: 1.5, ease: 'power3.inOut', delay: 0.15 });
          }
        },
      });
      gsap.fromTo(
        head,
        { y: 42 },
        {
          y: 0,
          ease: 'none',
          scrollTrigger: { trigger: head, start: 'top 98%', end: 'top 60%', scrub: true },
        },
      );
    });
    const headObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          headlines.forEach((item) => {
            if (item.head === entry.target) item.play();
          });
          headObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    headlines.forEach((item) => headObserver.observe(item.head));
    /* Safety: never leave a headline unbuilt if a viewer swallows events. */
    window.setTimeout(() => {
      headlines.forEach((item) => {
        if (item.head.getBoundingClientRect().top < window.innerHeight) item.play();
      });
    }, 2600);

    /* Level + tier cards: heavier reveal (rise + settle, staggered). */
    const cards = gsap.utils.toArray<HTMLElement>('.tier, .level-detail');
    cards.forEach((card) => {
      card.classList.remove('rv');
      gsap.set(card, { opacity: 0, y: 56 });
    });
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = cards.indexOf(entry.target as HTMLElement);
          gsap.to(entry.target, {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: 'power3.out',
            delay: (Math.max(idx, 0) % 3) * 0.09,
          });
          cardObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    cards.forEach((card) => cardObserver.observe(card));
    window.setTimeout(() => {
      cards.forEach((card) => {
        if (card.getBoundingClientRect().top < window.innerHeight) {
          gsap.to(card, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' });
        }
      });
    }, 2600);

    /* Terrace image drifts slower than the page — deliberate parallax. */
    gsap.set('.moment img.bg', { scale: 1.12 });
    gsap.to('.moment img.bg', {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: { trigger: '.moment', start: 'top bottom', end: 'bottom top', scrub: true },
    });

    /* True pin, desktop only: the manifesto headline locks while the
       room breathes, then releases into the walk. Touch / in-app
       viewers keep the IO letter build + settle, no pin risk. */
    if (window.matchMedia('(min-width: 900px) and (pointer: fine)').matches) {
      ScrollTrigger.create({
        trigger: '.manifesto',
        start: 'top top+=80',
        end: '+=38%',
        pin: '.manifesto .inner',
        pinSpacing: true,
        anticipatePin: 1,
      });
    }
  } catch {
    /* GSAP failed mid-flight: restore plain visibility for anything split. */
    all<HTMLElement>('.split-head, .tier, .level-detail').forEach((element) => {
      element.classList.add('in');
      element.style.opacity = '1';
      element.style.transform = 'none';
      element.querySelectorAll<HTMLElement>('.char').forEach((char) => {
        char.style.transform = 'none';
      });
    });
  }
}

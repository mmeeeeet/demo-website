/**
 * Maison Riviera — entry point.
 *
 * Each feature of the page is a self-contained module under src/modules;
 * this file only wires them up. Styles enter through the cascade in
 * src/styles/main.css.
 */

import './styles/main.css';

import { initBooking } from './modules/booking';
import { initChrome } from './modules/chrome';
import { initHero } from './modules/hero';
import { initLevels } from './modules/levels';
import { initMenu } from './modules/menu';
import { initMotion } from './modules/motion';
import { initReveal } from './modules/reveal';
import { initWalk } from './modules/walk';

initChrome();
initHero();
initWalk();
initLevels();
initMenu();
initBooking();
/* Motion claims the split headlines and cards (removing their `.rv`)
   before the reveal pass runs, so the two never fight over them. */
initMotion();
initReveal();

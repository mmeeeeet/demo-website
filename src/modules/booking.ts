import { LEVELS } from '../data/content';
import { el } from '../lib/dom';

/**
 * The reserve form. The estimate (nights × the selected level's rate)
 * updates live as dates change; the call to action is a real mailto
 * link whose href is rebuilt on every keystroke, so it works even in
 * embedded browsers that swallow script-driven navigation. A fallback
 * panel offers a second mail link and a copy-to-clipboard route.
 */

const CONCIERGE_EMAIL = 'meetgoswami0707@gmail.com';
const MS_PER_DAY = 86_400_000;

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatDollars(amount: number): string {
  return `$${amount.toLocaleString('en-CA')}`;
}

export function initBooking(): void {
  const form = el<HTMLFormElement>('bookForm');
  const name = el<HTMLInputElement>('bkName');
  const guests = el<HTMLSelectElement>('bkGuests');
  const checkIn = el<HTMLInputElement>('bkIn');
  const checkOut = el<HTMLInputElement>('bkOut');
  const levelSelect = el<HTMLSelectElement>('bkLevel');
  const nightsLine = el<HTMLSpanElement>('bkNights');
  const totalLine = el<HTMLSpanElement>('bkTotal');
  const send = el<HTMLAnchorElement>('bkSend');
  const mail2 = el<HTMLAnchorElement>('bkMail2');
  const panel = el<HTMLElement>('bkPanel');
  const copyBtn = el<HTMLButtonElement>('bkCopy');

  /* Sensible defaults: a three-night stay, a week from today. */
  const arrive = new Date();
  arrive.setDate(arrive.getDate() + 7);
  const depart = new Date();
  depart.setDate(depart.getDate() + 10);
  checkIn.value = toISODate(arrive);
  checkOut.value = toISODate(depart);

  function selectedLevel() {
    return LEVELS[Number(levelSelect.value)];
  }

  function nightCount(): number {
    return Math.round(
      (new Date(checkOut.value).getTime() - new Date(checkIn.value).getTime()) / MS_PER_DAY,
    );
  }

  /** Recomputes the estimate line; returns the night count (NaN if invalid). */
  function updateEstimate(): number {
    const nights = nightCount();
    const level = selectedLevel();

    if (!Number.isNaN(nights) && nights > 0) {
      nightsLine.textContent =
        `${nights} ${nights === 1 ? 'night' : 'nights'} · ${level.name} · ` +
        `${formatDollars(level.pricePerNight)} / night`;
      totalLine.innerHTML = `Estimate <b>${formatDollars(nights * level.pricePerNight)}</b>`;
    } else {
      nightsLine.textContent = 'Check-out must fall after check-in';
      totalLine.textContent = '';
    }
    return nights;
  }

  /** The request as plain text, or null when the dates don't make a stay. */
  function buildRequest(): { subject: string; body: string } | null {
    const nights = nightCount();
    if (Number.isNaN(nights) || nights <= 0) return null;
    const level = selectedLevel();
    return {
      subject: `Maison Riviera — ${level.name}, ${checkIn.value} → ${checkOut.value}`,
      body: [
        `Name: ${name.value || '—'}`,
        `Level: ${level.name} (${formatDollars(level.pricePerNight)} / night)`,
        `Check-in: ${checkIn.value}`,
        `Check-out: ${checkOut.value}`,
        `Nights: ${nights}`,
        `Guests: ${guests.value}`,
        `Estimate: ${formatDollars(nights * level.pricePerNight)}`,
        '',
        'Sent from the Maison Riviera demo website.',
      ].join('\n'),
    };
  }

  /** Keeps the estimate and both mail links in step with the form. */
  function refresh(): void {
    updateEstimate();
    const request = buildRequest();
    const href = request
      ? `mailto:${CONCIERGE_EMAIL}?subject=${encodeURIComponent(request.subject)}` +
        `&body=${encodeURIComponent(request.body)}`
      : '#';
    send.href = href;
    mail2.href = href;
  }

  [name, guests, checkIn, checkOut, levelSelect].forEach((field) => {
    field.addEventListener('input', refresh);
    field.addEventListener('change', refresh);
  });
  refresh();

  send.addEventListener('click', (event) => {
    if (!buildRequest()) {
      event.preventDefault();
      checkOut.focus();
      return;
    }
    panel.hidden = false;
  });

  /* Enter inside a field submits the form; route it through the link. */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    send.click();
  });

  copyBtn.addEventListener('click', async () => {
    const request = buildRequest();
    if (!request) return;
    const text = `${request.subject}\n\n${request.body}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    const original = copyBtn.textContent;
    copyBtn.textContent = 'Copied ✓';
    window.setTimeout(() => {
      copyBtn.textContent = original;
    }, 2000);
  });
}

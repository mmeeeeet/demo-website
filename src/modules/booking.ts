import { LEVELS } from '../data/content';
import { el } from '../lib/dom';

/**
 * The reserve form. The estimate (nights × the selected level's rate)
 * updates live as dates change; submitting opens the visitor's email
 * client with the request pre-filled — a demo property has no inbox,
 * so the mailto *is* the booking channel.
 */

const CONCIERGE_EMAIL = 'stay@maison-riviera.example';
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

  /** Recomputes the estimate; returns the night count (NaN if invalid). */
  function updateEstimate(): number {
    const nights = Math.round(
      (new Date(checkOut.value).getTime() - new Date(checkIn.value).getTime()) / MS_PER_DAY,
    );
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

  [checkIn, checkOut, levelSelect].forEach((field) =>
    field.addEventListener('change', updateEstimate),
  );
  updateEstimate();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const nights = updateEstimate();
    if (!nights || nights <= 0) {
      checkOut.focus();
      return;
    }
    const level = selectedLevel();
    const subject = encodeURIComponent(
      `Maison Riviera — ${level.name}, ${checkIn.value} → ${checkOut.value}`,
    );
    const body = encodeURIComponent(
      [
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
    );
    window.location.href = `mailto:${CONCIERGE_EMAIL}?subject=${subject}&body=${body}`;
  });
}

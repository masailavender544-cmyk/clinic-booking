export const SLOT_MINUTES = 30;
// The clinic works in Nairobi time (UTC+3). Times are stored in UTC.
export const CLINIC_UTC_OFFSET = '+03:00';

/** Builds a Date from a clinic-local date (YYYY-MM-DD) and time (HH:mm). */
export function toDate(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${CLINIC_UTC_OFFSET}`);
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function toTimeString(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}

/** A slot must start on a 30-minute boundary (:00 or :30). */
export function isOnSlotBoundary(time: string): boolean {
  return toMinutes(time) % SLOT_MINUTES === 0;
}

/** The whole slot must fit inside the doctor's working hours. */
export function isWithinWorkingHours(
  startTime: string,
  workStart: string,
  workEnd: string,
): boolean {
  const start = toMinutes(startTime);
  return start >= toMinutes(workStart) && start + SLOT_MINUTES <= toMinutes(workEnd);
}

/** Two time ranges overlap when each starts before the other ends. */
export function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function isInPast(start: Date, now: Date = new Date()): boolean {
  return start.getTime() <= now.getTime();
}

/** All slot start times for a working day, e.g. ['09:00', '09:30', ...]. */
export function generateSlots(workStart: string, workEnd: string): string[] {
  const slots: string[] = [];
  for (let t = toMinutes(workStart); t + SLOT_MINUTES <= toMinutes(workEnd); t += SLOT_MINUTES) {
    slots.push(toTimeString(t));
  }
  return slots;
}
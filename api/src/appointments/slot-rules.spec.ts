import {
  generateSlots,
  isInPast,
  isOnSlotBoundary,
  isWithinWorkingHours,
  overlaps,
  toDate,
} from './slot-rules';

describe('slot rules', () => {
  describe('isOnSlotBoundary', () => {
    it('accepts :00 and :30', () => {
      expect(isOnSlotBoundary('09:00')).toBe(true);
      expect(isOnSlotBoundary('09:30')).toBe(true);
    });
    it('rejects other minutes', () => {
      expect(isOnSlotBoundary('09:15')).toBe(false);
      expect(isOnSlotBoundary('09:45')).toBe(false);
    });
  });

  describe('isWithinWorkingHours', () => {
    it('accepts the first and last slot of the day', () => {
      expect(isWithinWorkingHours('09:00', '09:00', '17:00')).toBe(true);
      expect(isWithinWorkingHours('16:30', '09:00', '17:00')).toBe(true);
    });
    it('rejects a slot before opening or that runs past closing', () => {
      expect(isWithinWorkingHours('08:30', '09:00', '17:00')).toBe(false);
      expect(isWithinWorkingHours('17:00', '09:00', '17:00')).toBe(false);
    });
  });

  describe('overlaps', () => {
    const start = toDate('2026-12-10', '10:00');
    const end = toDate('2026-12-10', '10:30');

    it('detects the same slot', () => {
      expect(overlaps(start, end, start, end)).toBe(true);
    });
    it('detects a partial overlap', () => {
      expect(overlaps(start, end, toDate('2026-12-10', '10:15'), toDate('2026-12-10', '10:45'))).toBe(true);
    });
    it('allows back-to-back slots', () => {
      expect(overlaps(start, end, end, toDate('2026-12-10', '11:00'))).toBe(false);
    });
    it('allows a different day', () => {
      expect(overlaps(start, end, toDate('2026-12-11', '10:00'), toDate('2026-12-11', '10:30'))).toBe(false);
    });
  });

  describe('isInPast', () => {
    const now = new Date('2026-12-10T08:00:00.000Z');
    it('is true for an earlier time and for the current moment', () => {
      expect(isInPast(new Date('2026-12-10T07:00:00.000Z'), now)).toBe(true);
      expect(isInPast(now, now)).toBe(true);
    });
    it('is false for a later time', () => {
      expect(isInPast(new Date('2026-12-10T09:00:00.000Z'), now)).toBe(false);
    });
  });

  describe('toDate', () => {
    it('treats input as Nairobi time (UTC+3)', () => {
      expect(toDate('2026-12-10', '10:00').toISOString()).toBe('2026-12-10T07:00:00.000Z');
    });
  });

  describe('generateSlots', () => {
    it('creates 30-minute slots that fit the working day', () => {
      expect(generateSlots('09:00', '11:00')).toEqual(['09:00', '09:30', '10:00', '10:30']);
    });
    it('returns no slots when the day is shorter than one slot', () => {
      expect(generateSlots('09:00', '09:15')).toEqual([]);
    });
  });
});
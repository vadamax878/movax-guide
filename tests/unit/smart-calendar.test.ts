import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  formatTimeRemaining,
  formatEventTime,
  formatNumber,
  buildCommunityEvents,
  loadUserEvents,
  saveUserEvents,
  type CalendarEvent,
} from '../../src/pages/SmartCalendar';

const STORAGE_KEY = 'movax-calendar-events';

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY);
});

afterEach(() => {
  localStorage.removeItem(STORAGE_KEY);
});

describe('Smart Calendar — date formatting', () => {
  const now = Math.floor(Date.now() / 1000);

  describe('formatTimeRemaining', () => {
    it('returns startsIn for future events', () => {
      const result = formatTimeRemaining(now + 86400 * 2, now + 86400 * 2 + 3600, 'en');
      expect(result).toContain('Starts in');
    });

    it('returns timeRemaining for ongoing events', () => {
      const result = formatTimeRemaining(now - 3600, now + 3600, 'en');
      expect(result).toContain('Time Remaining');
    });

    it('returns endedAgo for past events', () => {
      const result = formatTimeRemaining(now - 86400, now - 3600, 'en');
      expect(result).toBe('Ended');
    });

    it('returns Arabic labels for ar lang', () => {
      const result = formatTimeRemaining(now - 86400, now - 3600, 'ar');
      expect(result).toBe('انتهت منذ');
    });
  });

  describe('formatEventTime', () => {
    it('returns formatted time for valid timestamp', () => {
      const result = formatEventTime(now, 'en');
      expect(result).not.toBe('—');
      expect(result.length).toBeGreaterThan(0);
    });

    it('returns dash for zero timestamp', () => {
      expect(formatEventTime(0, 'en')).toBe('—');
    });
  });

  describe('formatNumber', () => {
    it('formats numbers with locale separators', () => {
      expect(formatNumber(12345)).toBe('12,345');
    });

    it('returns dash for null', () => {
      expect(formatNumber(null)).toBe('—');
    });

    it('returns dash for undefined', () => {
      expect(formatNumber(undefined)).toBe('—');
    });
  });
});

describe('Smart Calendar — community events', () => {
  it('returns 6 default community events', () => {
    const events = buildCommunityEvents();
    expect(events.length).toBe(6);
  });

  it('all community events are estimated', () => {
    const events = buildCommunityEvents();
    events.forEach((ev) => {
      expect(ev.isEstimated).toBe(true);
      expect(ev.source).toBe('community');
    });
  });

  it('all community events have valid dates', () => {
    const events = buildCommunityEvents();
    const now = Math.floor(Date.now() / 1000);
    events.forEach((ev) => {
      expect(ev.beginTs).toBeGreaterThan(now);
      expect(ev.endTs).toBeGreaterThan(ev.beginTs);
    });
  });

  it('includes known Whiteout Survival event categories', () => {
    const events = buildCommunityEvents();
    const categories = events.map((e) => e.category);
    expect(categories).toContain('Rally');
    expect(categories).toContain('Monster');
    expect(categories).toContain('SVS');
  });
});

describe('Smart Calendar — localStorage persistence', () => {
  it('saveUserEvents and loadUserEvents roundtrip', () => {
    const events = [
      {
        id: 'test-1',
        name: 'Test Event',
        category: 'Test',
        beginTs: Math.floor(Date.now() / 1000) + 3600,
        endTs: Math.floor(Date.now() / 1000) + 7200,
        isEstimated: true,
        createdAt: Date.now(),
      },
    ];

    saveUserEvents(events);
    const loaded = loadUserEvents();

    expect(loaded.length).toBe(1);
    expect(loaded[0].name).toBe('Test Event');
    expect(loaded[0].category).toBe('Test');
  });

  it('loadUserEvents returns empty array when no data', () => {
    expect(loadUserEvents()).toEqual([]);
  });

  it('saveUserEvents overwrites existing data', () => {
    saveUserEvents([
      {
        id: 'test-1',
        name: 'First',
        category: 'Test',
        beginTs: Math.floor(Date.now() / 1000) + 3600,
        endTs: Math.floor(Date.now() / 1000) + 7200,
        isEstimated: true,
        createdAt: Date.now(),
      },
    ]);
    saveUserEvents([
      {
        id: 'test-2',
        name: 'Second',
        category: 'Test',
        beginTs: Math.floor(Date.now() / 1000) + 10000,
        endTs: Math.floor(Date.now() / 1000) + 11000,
        isEstimated: false,
        createdAt: Date.now(),
      },
    ]);
    const loaded = loadUserEvents();
    expect(loaded.length).toBe(1);
    expect(loaded[0].name).toBe('Second');
  });
});

describe('Smart Calendar — CalendarEvent type', () => {
  it('CalendarEvent type has required fields', () => {
    const ev: CalendarEvent = {
      id: 'evt-1',
      name: 'Test',
      category: 'Test',
      beginTs: Math.floor(Date.now() / 1000),
      endTs: Math.floor(Date.now() / 1000) + 3600,
      source: 'local',
      isEstimated: true,
    };
    expect(ev.id).toBe('evt-1');
    expect(ev.source).toBe('local');
    expect(ev.isEstimated).toBe(true);
  });
});

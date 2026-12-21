import { effectiveHour, ambientAt } from '../../world/render/daylight';
import { cityAmbient } from './weather';
import { choose, weatherLabel } from '../../world/climate';
import { expect, it, vi } from 'vitest';
import { conditions, intervalMs, liveClimate, weatherForCycle } from './liveClimate';

it('maps precipitation and visibility to the city effects', () => {
  expect([0, 2, 45, 51, 63, 71, 77, 80, 85, 86, 95].map(conditions)).toEqual([
    '',
    'clouds',
    'fog',
    'rain',
    'rain',
    'snow',
    'snow',
    'rain',
    'snow',
    'snow',
    'rain',
  ]);
});

it('limits requests to half-hour intervals and never sends full coordinates', async () => {
  vi.useFakeTimers();
  const winter = new Date(2026, 11, 17, 17, 49);
  vi.setSystemTime(winter);
  const sunset = winter.getTime() / 1000 - 3600;
  let code = 71;
  let selected = '';
  const doc = Object.assign(new EventTarget(), {
    hidden: false,
    createElement: () => ({ style: {}, append() {}, setAttribute() {} }),
  });
  const fetch = vi.fn(async (_url: string) => ({
    ok: true,
    json: async () => ({ current: { weather_code: code }, daily: { sunrise: [sunset - 9 * 3600], sunset: [sunset] } }),
  }));
  vi.stubGlobal('navigator', {
    geolocation: {
      getCurrentPosition: (cb: Function) => cb({ coords: { latitude: 44.4268, longitude: 26.1025 } }),
    },
  });
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('fetch', fetch);
  try {
    const live = liveClimate(
      value => { selected = value; },
      doc.createElement() as unknown as HTMLElement,
    );
    weatherForCycle('auto');
    await vi.advanceTimersByTimeAsync(0);
    expect(cityAmbient('auto').night).toBe(1);
    expect(cityAmbient('auto').hour).toBeCloseTo(17 + 49/60);
    expect(ambientAt(effectiveHour('auto', null, winter)).night).toBe(1);
    expect(cityAmbient('day').night).toBe(0);
    expect(effectiveHour('auto', 12, winter)).toBe(12);
    code = 63;
    await vi.advanceTimersByTimeAsync(intervalMs - 1);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toContain('latitude=44.4&longitude=26.1&');
    expect(live.value()).toBe('snow');
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(live.value()).toBe('rain');
    code = 71;
    choose('rain');
    await vi.advanceTimersByTimeAsync(intervalMs);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(live.value()).toBe('rain');
    weatherForCycle('auto');
    await vi.advanceTimersByTimeAsync(1);
    expect(selected).toBe('live');
    expect(live.value()).toBe('snow');
    live.dispose();
    // Closing Map cannot stop the windows from receiving new forecasts.
    await vi.advanceTimersByTimeAsync(intervalMs);
    expect(fetch).toHaveBeenCalledTimes(4);
    weatherForCycle('night');
    expect(live.value()).toBe('');
    await vi.advanceTimersByTimeAsync(intervalMs);
    expect(fetch).toHaveBeenCalledTimes(4);
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

it('labels actual map conditions without a mounted settings panel', () => {
  const values = ['', 'rain', 'snow', 'clouds', 'fog', 'leaves', 'fireflies'];
  const labels = values.map(weatherLabel);
  expect(labels.every(Boolean)).toBe(true);
  expect(new Set(labels).size).toBe(values.length);
});

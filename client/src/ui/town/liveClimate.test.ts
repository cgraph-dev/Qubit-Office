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
  const select = Object.assign(new EventTarget(), { value: 'live', options: [] });
  const doc = Object.assign(new EventTarget(), {
    hidden: false,
    createElement: () => ({ style: {}, append() {}, setAttribute() {} }),
  });
  const fetch = vi.fn(async (_url: string) => ({
    ok: true,
    json: async () => ({ current: { weather_code: 71 } }),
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
      select as unknown as HTMLSelectElement,
      doc.createElement() as unknown as HTMLElement,
    );
    await vi.advanceTimersByTimeAsync(intervalMs - 1);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toContain('latitude=44.4&longitude=26.1&');
    expect(live.value()).toBe('snow');
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch).toHaveBeenCalledTimes(2);
    select.value = 'rain';
    select.dispatchEvent(new Event('change'));
    await vi.advanceTimersByTimeAsync(intervalMs);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(live.value()).toBe('rain');
    weatherForCycle('auto');
    await vi.advanceTimersByTimeAsync(1);
    expect(select.value).toBe('live');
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

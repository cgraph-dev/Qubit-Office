import { expect, it } from 'vitest';

it('starts roof polygons at their first vertex instead of the canvas origin', () => {
  const source = require('node:fs').readFileSync(new URL('./roofForms.ts', import.meta.url), 'utf8') as string;
  expect(source).toContain('if (points.length >= 2) c.moveTo(points[0], points[1]);');
  expect(source).toContain('for (let i = 2; i < points.length; i += 2)');
});

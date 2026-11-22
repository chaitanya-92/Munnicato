import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  CROP_RATIOS,
  FILTERS,
  cropRect,
  normalizedCropRect,
  sourceSelection,
} from '../src/lib/videoEditing.js';

describe('video editing geometry', () => {
  it('preserves original dimensions when crop is disabled', () => {
    assert.deepEqual(cropRect(1920, 1080, null), {
      x: 0,
      y: 0,
      width: 1920,
      height: 1080,
    });
  });

  it('centres a 1:1 crop in a landscape frame', () => {
    assert.deepEqual(cropRect(1920, 1080, 1), {
      x: 420,
      y: 0,
      width: 1080,
      height: 1080,
    });
  });

  it('centres a 9:16 portrait crop in a landscape frame', () => {
    const rect = cropRect(1920, 1080, 9 / 16);
    assert.equal(rect.height, 1080);
    assert.equal(rect.width, 607.5);
    assert.equal(rect.x, (1920 - rect.width) / 2);
  });

  it('centres a wide crop inside tall video', () => {
    const rect = cropRect(1080, 1920, 16 / 9);
    assert.equal(rect.width, 1080);
    assert.equal(rect.height, 607.5);
    assert.equal(rect.y, (1920 - 607.5) / 2);
  });

  it('declares editing presets without duplicate identifiers', () => {
    for (const presets of [CROP_RATIOS, FILTERS]) {
      assert.equal(new Set(presets.map((preset) => preset.id)).size, presets.length);
    }
  });
});

describe('free crop geometry', () => {
  it('exports an arbitrary crop rather than the center of the frame', () => {
    assert.deepEqual(
      normalizedCropRect(1000, 500, {
        x: 0.1,
        y: 0.2,
        width: 0.4,
        height: 0.5,
      }),
      { x: 100, y: 100, width: 400, height: 250 },
    );
  });
  it('clamps selections to the original frame', () => {
    const rect = normalizedCropRect(1000, 500, {
      x: 0.8,
      y: 0.9,
      width: 0.9,
      height: 0.9,
    });
    assert.ok(rect.x + rect.width <= 1000);
    assert.ok(rect.y + rect.height <= 500);
    assert.ok(rect.width > 0 && rect.height > 0);
  });
  it('includes free crop among editor options', () => {
    assert.ok(CROP_RATIOS.some((option) => option.id === 'free'));
  });
});

describe('flipped crop coordinate mapping', () => {
  it('mirrors the displayed selection into source pixels on horizontal flip', () => {
    const rect = normalizedCropRect(
      1000,
      500,
      sourceSelection(
        {
          x: 0.1,
          y: 0.2,
          width: 0.3,
          height: 0.4,
        },
        true,
        false,
      ),
    );
    for (const [key, target] of Object.entries({ x: 600, y: 100, width: 300, height: 200 }))
      assert.ok(Math.abs(rect[key] - target) < 1e-6);
  });
  it('maps vertical and combined flips without altering dimensions', () => {
    const rect = sourceSelection({ x: 0.2, y: 0.1, width: 0.5, height: 0.3 }, true, true);
    for (const [key, target] of Object.entries({ x: 0.3, y: 0.6, width: 0.5, height: 0.3 }))
      assert.ok(Math.abs(rect[key] - target) < 1e-9);
  });
});

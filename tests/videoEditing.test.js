import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { CROP_RATIOS, FILTERS, cropRect } from '../src/lib/videoEditing.js';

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

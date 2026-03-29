import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5173';

test.describe('Solar System Scene Rendering', () => {
  test('canvas exists and has proper dimensions', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);

    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();

    const box = await canvas.boundingBox();
    expect(box.width).toBeGreaterThan(100);
    expect(box.height).toBeGreaterThan(100);
  });

  test('scene renders non-white pixels (3D content visible)', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(4000);

    const result = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return { error: 'no canvas found' };

      const ctx = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!ctx) return { error: 'could not get WebGL context' };
      if (ctx.isContextLost()) return { error: 'WebGL context is lost' };

      const width = canvas.width;
      const height = canvas.height;
      const pixels = new Uint8Array(width * height * 4);
      ctx.readPixels(0, 0, width, height, ctx.RGBA, ctx.UNSIGNED_BYTE, pixels);

      let blackCount = 0;
      let whiteCount = 0;
      let colorCount = 0;
      const totalPixels = width * height;

      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        if (r < 10 && g < 10 && b < 10) blackCount++;
        else if (r > 245 && g > 245 && b > 245) whiteCount++;
        else colorCount++;
      }

      return {
        totalPixels,
        blackCount,
        whiteCount,
        colorCount,
        blackPct: ((blackCount / totalPixels) * 100).toFixed(1),
        whitePct: ((whiteCount / totalPixels) * 100).toFixed(1),
        colorPct: ((colorCount / totalPixels) * 100).toFixed(1),
      };
    });

    console.log('Pixel analysis:', result);

    expect(result.error).toBeUndefined();
    // The scene should NOT be mostly white -- space is dark
    expect(parseFloat(result.whitePct)).toBeLessThan(50);
    // There should be some colored pixels (planets, sun, stars)
    expect(result.colorCount).toBeGreaterThan(100);
  });

  test('no JavaScript errors on load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(4000);

    expect(errors).toEqual([]);
  });

  test('HUD elements are visible', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    await expect(page.locator('text=AI Academy')).toBeVisible();
    await expect(page.locator('text=Click a planet to explore')).toBeVisible();
  });

  test('WebGL context is not lost after 8 seconds', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(8000);

    const contextLost = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return 'no canvas';
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return 'no context';
      return gl.isContextLost() ? 'lost' : 'ok';
    });

    expect(contextLost).toBe('ok');
  });
});

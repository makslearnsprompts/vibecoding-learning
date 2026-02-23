import { describe, it, expect } from 'vitest';
import { existsSync } from 'fs';
import { resolve } from 'path';
import { planets } from '../data/planets';

const PUBLIC_DIR = resolve(__dirname, '../../public');

function textureExists(texturePath) {
  return existsSync(resolve(PUBLIC_DIR, texturePath.replace(/^\//, '')));
}

describe('Texture files exist on disk', () => {
  it('every planet main texture file exists', () => {
    for (const planet of planets) {
      expect(
        textureExists(planet.texture),
        `Missing texture for ${planet.id}: ${planet.texture}`,
      ).toBe(true);
    }
  });

  it('Earth night and cloud textures exist', () => {
    const earth = planets.find((p) => p.id === 'earth');
    if (earth) {
      expect(textureExists(earth.nightTexture), `Missing: ${earth.nightTexture}`).toBe(true);
      expect(textureExists(earth.cloudsTexture), `Missing: ${earth.cloudsTexture}`).toBe(true);
    }
  });

  it('Saturn ring texture exists', () => {
    const saturn = planets.find((p) => p.id === 'saturn');
    if (saturn && saturn.ringTexture) {
      expect(textureExists(saturn.ringTexture), `Missing: ${saturn.ringTexture}`).toBe(true);
    }
  });

  it('Sun texture exists', () => {
    expect(textureExists('/textures/2k_sun.jpg'), 'Missing sun texture').toBe(true);
  });

  it('Milky way skybox texture exists', () => {
    expect(textureExists('/textures/2k_stars_milky_way.jpg'), 'Missing milky way texture').toBe(true);
  });
});

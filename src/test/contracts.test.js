import { describe, it, expect } from 'vitest';

describe('Module exports and contracts', () => {
  it('store exports useStore', async () => {
    const mod = await import('../store');
    expect(typeof mod.useStore).toBe('function');
  });

  it('planets data exports planets array', async () => {
    const mod = await import('../data/planets');
    expect(Array.isArray(mod.planets)).toBe(true);
  });

  it('leaderboard data exports leaderboard array', async () => {
    const mod = await import('../data/leaderboard');
    expect(Array.isArray(mod.leaderboard)).toBe(true);
  });

  it('constants exports required values', async () => {
    const mod = await import('../utils/constants');
    expect(mod.CAMERA_OVERVIEW_POSITION).toBeDefined();
    expect(mod.CAMERA_FOV).toBeDefined();
    expect(mod.PLANET_HOVER_SCALE).toBeDefined();
  });

  it('planetPositions exports a Map', async () => {
    const mod = await import('../utils/planetPositions');
    expect(mod.planetPositions instanceof Map).toBe(true);
  });
});

describe('Store-Component interface contract', () => {
  it('store state has all fields that components read', () => {
    const { useStore } = require('../store');
    const state = useStore.getState();

    const requiredStateKeys = ['selectedPlanet', 'showLeaderboard'];
    for (const key of requiredStateKeys) {
      expect(state, `Store missing state key: ${key}`).toHaveProperty(key);
    }

    const requiredActions = ['selectPlanet', 'clearSelection', 'toggleLeaderboard', 'closeLeaderboard'];
    for (const action of requiredActions) {
      expect(typeof state[action], `Store missing action: ${action}`).toBe('function');
    }
  });

  it('Planet component does NOT read getPlanetStatus/getPlanetProgress (removed)', () => {
    const { useStore } = require('../store');
    const state = useStore.getState();
    expect(state.getPlanetStatus).toBeUndefined();
    expect(state.getPlanetProgress).toBeUndefined();
  });
});

describe('Planet data matches component expectations', () => {
  it('EarthMesh fields: earth planet has nightTexture and cloudsTexture', async () => {
    const { planets } = await import('../data/planets');
    const earth = planets.find((p) => p.isEarth);
    if (earth) {
      expect(typeof earth.nightTexture).toBe('string');
      expect(typeof earth.cloudsTexture).toBe('string');
    }
  });

  it('SaturnRings fields: ringed planets with ringTexture have string path', async () => {
    const { planets } = await import('../data/planets');
    for (const p of planets) {
      if (p.hasRings && p.ringTexture) {
        expect(typeof p.ringTexture).toBe('string');
      }
    }
  });

  it('Atmosphere fields: planets with atmosphereColor have valid values', async () => {
    const { planets } = await import('../data/planets');
    for (const p of planets) {
      if (p.atmosphereColor) {
        expect(typeof p.atmosphereColor).toBe('string');
        if (p.atmosphereIntensity !== undefined) {
          expect(typeof p.atmosphereIntensity).toBe('number');
        }
      }
    }
  });
});

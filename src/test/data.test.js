import { describe, it, expect } from 'vitest';
import { planets } from '../data/planets';
import { leaderboard } from '../data/leaderboard';

const REQUIRED_PLANET_FIELDS = [
  'id', 'name', 'planetName', 'color', 'emissive', 'size',
  'orbitRadius', 'orbitSpeed', 'tilt', 'hasRings', 'texture', 'description', 'lessons',
];

const REQUIRED_LESSON_FIELDS = ['id', 'title', 'type', 'xp'];

const REQUIRED_LEADERBOARD_FIELDS = ['rank', 'name', 'avatar', 'score', 'completedCourses'];

describe('Planet data integrity', () => {
  it('exports a non-empty array of planets', () => {
    expect(Array.isArray(planets)).toBe(true);
    expect(planets.length).toBeGreaterThanOrEqual(5);
  });

  it('every planet has all required fields', () => {
    for (const planet of planets) {
      for (const field of REQUIRED_PLANET_FIELDS) {
        expect(planet, `Planet "${planet.id || 'unknown'}" is missing field "${field}"`).toHaveProperty(field);
      }
    }
  });

  it('every planet has unique id', () => {
    const ids = planets.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every planet has valid numeric properties', () => {
    for (const planet of planets) {
      expect(planet.size).toBeGreaterThan(0);
      expect(planet.orbitRadius).toBeGreaterThan(0);
      expect(typeof planet.orbitSpeed).toBe('number');
    }
  });

  it('every planet has a texture path starting with /textures/', () => {
    for (const planet of planets) {
      expect(planet.texture, `Planet "${planet.id}" texture`).toMatch(/^\/textures\//);
    }
  });

  it('every planet has at least one lesson', () => {
    for (const planet of planets) {
      expect(planet.lessons.length, `Planet "${planet.id}" has no lessons`).toBeGreaterThanOrEqual(1);
    }
  });

  it('every lesson has required fields', () => {
    for (const planet of planets) {
      for (const lesson of planet.lessons) {
        for (const field of REQUIRED_LESSON_FIELDS) {
          expect(
            lesson,
            `Lesson "${lesson.id || lesson.title || 'unknown'}" in planet "${planet.id}" missing "${field}"`,
          ).toHaveProperty(field);
        }
      }
    }
  });

  it('Earth planet has special isEarth flag and extra textures', () => {
    const earth = planets.find((p) => p.id === 'earth');
    if (earth) {
      expect(earth.isEarth).toBe(true);
      expect(earth.nightTexture).toBeTruthy();
      expect(earth.cloudsTexture).toBeTruthy();
    }
  });

  it('Saturn planet has ring texture', () => {
    const saturn = planets.find((p) => p.id === 'saturn');
    if (saturn) {
      expect(saturn.hasRings).toBe(true);
      expect(saturn.ringTexture).toBeTruthy();
    }
  });
});

describe('Leaderboard data integrity', () => {
  it('exports a non-empty array', () => {
    expect(Array.isArray(leaderboard)).toBe(true);
    expect(leaderboard.length).toBeGreaterThan(0);
  });

  it('every entry has required fields', () => {
    for (const entry of leaderboard) {
      for (const field of REQUIRED_LEADERBOARD_FIELDS) {
        expect(entry, `Entry rank ${entry.rank} missing "${field}"`).toHaveProperty(field);
      }
    }
  });

  it('entries are sorted by rank', () => {
    for (let i = 1; i < leaderboard.length; i++) {
      expect(leaderboard[i].rank).toBeGreaterThan(leaderboard[i - 1].rank);
    }
  });
});

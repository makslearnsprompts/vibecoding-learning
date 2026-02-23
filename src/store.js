import { create } from 'zustand';
import { planets } from './data/planets';

export const useStore = create((set, get) => ({
  selectedPlanet: null,
  showLeaderboard: false,
  completedLessons: new Set(),
  activeLessonView: null,

  selectPlanet: (id) => set({ selectedPlanet: id, showLeaderboard: false }),
  clearSelection: () => set({ selectedPlanet: null }),

  toggleLeaderboard: () =>
    set((s) => ({ showLeaderboard: !s.showLeaderboard, selectedPlanet: null })),
  closeLeaderboard: () => set({ showLeaderboard: false }),

  openLessonView: (planetId, lessonId) =>
    set({ activeLessonView: { planetId, lessonId } }),
  closeLessonView: () => set({ activeLessonView: null }),
  setActiveLesson: (lessonId) =>
    set((s) => {
      if (!s.activeLessonView) return {};
      return { activeLessonView: { ...s.activeLessonView, lessonId } };
    }),

  completeLesson: (planetId, lessonId) =>
    set((s) => {
      const next = new Set(s.completedLessons);
      next.add(`${planetId}:${lessonId}`);
      return { completedLessons: next };
    }),

  isLessonCompleted: (planetId, lessonId) =>
    get().completedLessons.has(`${planetId}:${lessonId}`),

  getPlanetProgress: (planetId) => {
    const planet = planets.find((p) => p.id === planetId);
    if (!planet) return 0;
    const completed = planet.lessons.filter((l) =>
      get().completedLessons.has(`${planetId}:${l.id}`),
    ).length;
    return Math.round((completed / planet.lessons.length) * 100);
  },

  getPlanetStatus: (planetId) => {
    const state = get();
    const planet = planets.find((p) => p.id === planetId);
    if (!planet) return 'locked';

    const completed = planet.lessons.filter((l) =>
      state.completedLessons.has(`${planetId}:${l.id}`),
    ).length;

    if (completed === planet.lessons.length) return 'completed';
    if (completed > 0) return 'in-progress';

    if (planet.order === 1) return 'unlocked';

    const prev = planets.find((p) => p.order === planet.order - 1);
    if (!prev) return 'unlocked';

    const prevCompleted = prev.lessons.filter((l) =>
      state.completedLessons.has(`${prev.id}:${l.id}`),
    ).length;

    return prevCompleted === prev.lessons.length ? 'unlocked' : 'locked';
  },
}));

import { create } from 'zustand';

export const useStore = create((set) => ({
  selectedPlanet: null,
  showLeaderboard: false,

  selectPlanet: (id) => set({ selectedPlanet: id, showLeaderboard: false }),
  clearSelection: () => set({ selectedPlanet: null }),
  toggleLeaderboard: () =>
    set((s) => ({ showLeaderboard: !s.showLeaderboard, selectedPlanet: null })),
  closeLeaderboard: () => set({ showLeaderboard: false }),
}));

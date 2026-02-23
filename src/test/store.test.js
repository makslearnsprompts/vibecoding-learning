import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../store';

describe('Zustand store', () => {
  beforeEach(() => {
    useStore.setState({
      selectedPlanet: null,
      showLeaderboard: false,
    });
  });

  it('exports useStore as a function', () => {
    expect(typeof useStore).toBe('function');
  });

  it('has all required state fields', () => {
    const state = useStore.getState();
    expect(state).toHaveProperty('selectedPlanet');
    expect(state).toHaveProperty('showLeaderboard');
  });

  it('has all required actions', () => {
    const state = useStore.getState();
    expect(typeof state.selectPlanet).toBe('function');
    expect(typeof state.clearSelection).toBe('function');
    expect(typeof state.toggleLeaderboard).toBe('function');
    expect(typeof state.closeLeaderboard).toBe('function');
  });

  it('selectPlanet sets selectedPlanet and hides leaderboard', () => {
    useStore.getState().selectPlanet('mercury');
    const state = useStore.getState();
    expect(state.selectedPlanet).toBe('mercury');
    expect(state.showLeaderboard).toBe(false);
  });

  it('clearSelection resets selectedPlanet to null', () => {
    useStore.getState().selectPlanet('earth');
    useStore.getState().clearSelection();
    expect(useStore.getState().selectedPlanet).toBeNull();
  });

  it('toggleLeaderboard flips showLeaderboard and clears planet', () => {
    useStore.getState().selectPlanet('mars');
    useStore.getState().toggleLeaderboard();
    const state = useStore.getState();
    expect(state.showLeaderboard).toBe(true);
    expect(state.selectedPlanet).toBeNull();
  });

  it('closeLeaderboard sets showLeaderboard to false', () => {
    useStore.getState().toggleLeaderboard();
    useStore.getState().closeLeaderboard();
    expect(useStore.getState().showLeaderboard).toBe(false);
  });
});

import {create} from 'zustand';

/**
 * Accent of the hero banner that is on screen right now. Not persisted: it is
 * re-derived from the artwork (the pixel extraction itself is cached on disk),
 * and the theme falls back to the brand accent until the first value arrives.
 */
interface HeroAccentState {
  accent: string | null;
  setAccent: (accent: string | null) => void;
}

const useHeroAccentStore = create<HeroAccentState>(set => ({
  accent: null,
  setAccent: accent =>
    set(state => (state.accent === accent ? state : {accent})),
}));

export default useHeroAccentStore;

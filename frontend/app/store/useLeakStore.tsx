import { create } from "zustand";
import type { LeakResult } from "../utils/leakCheck";

interface LeakState {
  leak: LeakResult | null;
  loading: boolean;
  setLeak: (leak: LeakResult | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useLeakStore = create<LeakState>((set) => ({
  leak: null,
  loading: false,
  setLeak: (leak) => set({ leak }),
  setLoading: (loading) => set({ loading }),
}));

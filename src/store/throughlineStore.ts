import { create } from 'zustand';
import { nlpService } from '../services/nlpService';
import { Throughline } from '../types/throughline';

interface ThroughlineStore {
  throughlines: Throughline[];
  selectedThroughlineId: string | null;
  analyzing: boolean;
  error: string | null;
  addThroughline: (throughline: Throughline) => void;
  updateThroughline: (id: string, updates: Partial<Throughline>) => void;
  selectThroughline: (id: string | null) => void;
  analyzeThroughlines: (context: string) => Promise<void>;
}

const useThroughlineStore = create<ThroughlineStore>((set, get) => ({
  throughlines: [],
  selectedThroughlineId: null,
  analyzing: false,
  error: null,

  addThroughline: throughline =>
    set(state => ({
      throughlines: [...state.throughlines, throughline],
    })),

  updateThroughline: (id, updates) =>
    set(state => ({
      throughlines: state.throughlines.map(t =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),

  selectThroughline: id => set({ selectedThroughlineId: id }),

  analyzeThroughlines: async context => {
    set({ analyzing: true, error: null });

    try {
      const analysis = await nlpService.analyzeThroughlines(context);
      set(state => ({
        throughlines: analysis.throughlines,
      }));
    } catch (error) {
      set({ error: 'Failed to analyze throughlines' });
    } finally {
      set({ analyzing: false });
    }
  },
}));

export default useThroughlineStore;

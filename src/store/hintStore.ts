import { create } from 'zustand';

export interface HintMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface HintStore {
  messages: HintMessage[];
  isLoading: boolean;
  error: string | null;
  addMessage: (msg: HintMessage) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clear: () => void;
}

export const useHintStore = create<HintStore>((set) => ({
  messages: [],
  isLoading: false,
  error: null,
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg], error: null })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  clear: () => set({ messages: [], error: null }),
}));

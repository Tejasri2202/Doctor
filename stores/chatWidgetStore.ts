import { create } from 'zustand';

interface ChatWidgetState {
  isWidgetVisible: boolean;
  setWidgetVisibility: (visible: boolean) => void;
}

export const useChatWidgetStore = create<ChatWidgetState>((set) => ({
  isWidgetVisible: true,
  setWidgetVisibility: (visible: boolean) => set({ isWidgetVisible: visible }),
}));
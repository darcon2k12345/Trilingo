import { create } from "zustand";
import { VocabEntry } from "@/lib/curriculum";

export interface GuidebookData {
  unitTitle: string;
  unitDescription: string;
  cefrLevel: string;
  cefrOutcome: string;
  courseTitle: string;
  courseLocale: string;
  grammarTip: string;
  vocab: VocabEntry[];
}

type GuidebookModalState = {
  isOpen: boolean;
  data: GuidebookData | null;
  open: (data: GuidebookData) => void;
  close: () => void;
};

export const useGuidebookModal = create<GuidebookModalState>((set) => ({
  isOpen: false,
  data: null,
  open: (data) => set({ isOpen: true, data }),
  close: () => set({ isOpen: false }),
}));

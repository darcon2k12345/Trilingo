import { create } from "zustand";
import { VocabEntry } from "@/lib/curriculum";

export interface FlashcardsData {
  unitTitle: string;
  courseTitle: string;
  courseCode: "es" | "jp" | "cn" | "ru";
  courseLocale: string;
  cefrLevel: string;
  vocab: VocabEntry[];
}

type FlashcardsModalState = {
  isOpen: boolean;
  data: FlashcardsData | null;
  open: (data: FlashcardsData) => void;
  close: () => void;
};

export const useFlashcardsModal = create<FlashcardsModalState>((set) => ({
  isOpen: false,
  data: null,
  open: (data) => set({ isOpen: true, data }),
  close: () => set({ isOpen: false }),
}));

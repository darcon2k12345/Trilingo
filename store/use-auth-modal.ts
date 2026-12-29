import { create } from "zustand";

type AuthModalState = {
  isOpen: boolean;
  defaultCourseId?: number;
  open: (courseId?: number) => void;
  close: () => void;
};

export const useAuthModal = create<AuthModalState>((set) => ({
  isOpen: false,
  defaultCourseId: 1,
  open: (courseId) => set({ isOpen: true, defaultCourseId: courseId ?? 1 }),
  close: () => set({ isOpen: false }),
}));

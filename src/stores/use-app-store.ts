import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserMatchProfile } from "@/types/opportunity";

interface UserSession {
  id: string;
  name: string;
  avatarUrl?: string;
  level: number;
  xp: number;
  streak_days?: number;
  onboardingCompleted: boolean;
}

export const DEFAULT_USER_PROFILE: UserMatchProfile = {
  interests: ["liderazgo", "tecnología", "participación ciudadana"],
  neighborhood: "Centro",
  passions: "impacto social e innovación",
  leadership_style: "create",
  work_preference: "both",
};

interface AppState {
  user: UserSession | null;
  userProfile: UserMatchProfile;
  sidebarOpen: boolean;
  mentorPanelOpen: boolean;
  setUser: (user: UserSession | null) => void;
  setUserProfile: (profile: Partial<UserMatchProfile>) => void;
  setSidebarOpen: (open: boolean) => void;
  setMentorPanelOpen: (open: boolean) => void;
  addXp: (amount: number) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      userProfile: DEFAULT_USER_PROFILE,
      sidebarOpen: true,
      mentorPanelOpen: false,
      setUser: (user) => set({ user }),
      setUserProfile: (profile) =>
        set((state) => ({
          userProfile: { ...state.userProfile, ...profile },
        })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setMentorPanelOpen: (mentorPanelOpen) => set({ mentorPanelOpen }),
      addXp: (amount) =>
        set((state) => {
          if (!state.user) return state;
          const newXp = state.user.xp + amount;
          const level = Math.floor(newXp / 500) + 1;
          return { user: { ...state.user, xp: newXp, level } };
        }),
    }),
    { name: "youthos-app" }
  )
);

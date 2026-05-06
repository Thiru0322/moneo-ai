import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import type { UserProfile } from "@moneo/contracts";

type SessionState = {
  token?: string;
  user?: UserProfile;
  hydrated: boolean;
  setSession: (token: string, user: UserProfile) => Promise<void>;
  restore: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useSessionStore = create<SessionState>((set) => ({
  hydrated: false,
  async setSession(token, user) {
    await AsyncStorage.setItem("moneo.session", JSON.stringify({ token, user }));
    set({ token, user });
  },
  async restore() {
    const raw = await AsyncStorage.getItem("moneo.session");
    if (raw) set(JSON.parse(raw));
    set({ hydrated: true });
  },
  async logout() {
    await AsyncStorage.removeItem("moneo.session");
    set({ token: undefined, user: undefined });
  }
}));

"use client";

import { create } from "zustand";
import type { NotificationItem, UserPublic } from "@/types";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
}

interface AuthUIState {
  user: UserPublic | null;
  isLoaded: boolean;
  notifications: NotificationItem[];
  language: "vi" | "en";
  toasts: ToastMessage[];
  fetchMe: () => Promise<void>;
  setUser: (user: UserPublic | null) => void;
  logout: () => Promise<void>;
  setLanguage: (lang: "vi" | "en") => void;
  markAllNotificationsRead: () => Promise<void>;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

export const useAuthStore = create<AuthUIState>((set, get) => ({
  user: null,
  isLoaded: false,
  notifications: [],
  language: "vi",
  toasts: [],
  fetchMe: async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        set({
          user: data.user ?? null,
          notifications: data.notifications ?? [],
          isLoaded: true,
        });
      } else {
        set({ user: null, isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },
  setUser: (user) => set({ user }),
  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    set({ user: null });
    get().pushToast({
      title: "Đã đăng xuất",
      description: "Hẹn gặp lại bạn tại 3Knapgame!",
      variant: "info",
    });
  },
  setLanguage: (language) => {
    set({ language });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("3k-game-lang", language);
      } catch {
        // Ignore storage errors in private browsing
      }
      document.documentElement.lang = language;
    }
  },
  markAllNotificationsRead: async () => {
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    await fetch("/api/account/notifications", { method: "PATCH" }).catch(() => {});
  },
  pushToast: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3800);
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

"use client";

import { create } from "zustand";
import { authFieldErrors } from "@/data/auth";
import { authService } from "@/services";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "@/services/auth-service";
import {
  clearGuestParticipantId,
  ensureGuestParticipantId,
  readGuestParticipantId,
} from "@/services/guest-session";
import { useProgressStore } from "@/stores/progress-store";
import type { User } from "@/types/user";

export type AuthStatus = "loading" | "anonymous" | "guest" | "authenticated";

type AuthState = {
  status: AuthStatus;
  user: User | null;
  hydrate: () => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<void>;
  changePassword: (input: ChangePasswordInput) => Promise<void>;
  requestPasswordReset: (input: ForgotPasswordInput) => Promise<void>;
  continueAsGuest: () => void;
};

let hydration: Promise<void> | null = null;

function guestStatus(): AuthStatus {
  return readGuestParticipantId() ? "guest" : "anonymous";
}

function sessionWasCleared(error: unknown): boolean {
  return error instanceof Error && error.message === authFieldErrors.signedOut;
}

export const useAuthStore = create<AuthState>((set, get) => {
  function endSignedInSession() {
    const participantId = get().user?.participantId ?? null;
    if (participantId && readGuestParticipantId() === participantId) {
      clearGuestParticipantId();
    }
    useProgressStore.getState().reset();
    set({ status: "anonymous", user: null });
  }

  return {
    status: "loading",
    user: null,

    hydrate: () => {
      if (get().status !== "loading") {
        return Promise.resolve();
      }
      if (!hydration) {
        hydration = (async () => {
          try {
            const user = await authService.getCurrentUser();
            if (user) {
              set({ status: "authenticated", user });
              return;
            }
            if (get().status === "loading") {
              set({ status: guestStatus(), user: null });
            }
          } catch {
            if (get().status === "loading") {
              set({ status: "anonymous", user: null });
            }
          } finally {
            hydration = null;
          }
        })();
      }

      return hydration;
    },

    register: async (input) => {
      const user = await authService.register(input);
      set({ status: "authenticated", user });
      await useProgressStore.getState().load(user.participantId);
    },

    login: async (input) => {
      const user = await authService.login(input);
      set({ status: "authenticated", user });
      await useProgressStore.getState().load(user.participantId);
    },

    logout: async () => {
      await authService.logout();
      endSignedInSession();
    },

    updateProfile: async (input) => {
      try {
        const user = await authService.updateProfile(input);
        set({ status: "authenticated", user });
      } catch (error) {
        if (sessionWasCleared(error)) {
          endSignedInSession();
        }
        throw error;
      }
    },

    changePassword: async (input) => {
      try {
        await authService.changePassword(input);
      } catch (error) {
        if (sessionWasCleared(error)) {
          endSignedInSession();
        }
        throw error;
      }
    },

    requestPasswordReset: async (input) => {
      await authService.requestPasswordReset(input);
    },

    continueAsGuest: () => {
      if (get().status === "authenticated") {
        return;
      }

      try {
        ensureGuestParticipantId();
      } catch {
        return;
      }

      set({ status: "guest", user: null });
    },
  };
});

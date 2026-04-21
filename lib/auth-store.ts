"use client"
import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

interface AuthState {
  token: string | null
  user: { id: string; name: string; email: string; role: string } | null
  setAuth: (token: string, user: AuthState["user"]) => void
  logout: () => void
  _hasHydrated: boolean
  setHasHydrated: (v: boolean) => void
}

function parseJwt(token: string) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    return JSON.parse(atob(base64))
  } catch { return null }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
      setAuth: (token, user) => {
        // validate token before storing
        const claims = parseJwt(token)
        if (!claims || claims.exp * 1000 < Date.now()) return
        set({ token, user })
      },
      logout: () => set({ token: null, user: null }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      // only persist these fields
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        // validate token on rehydration
        if (state?.token) {
          const claims = parseJwt(state.token)
          if (!claims || claims.exp * 1000 < Date.now()) {
            state.token = null
            state.user = null
          }
        }
        state?.setHasHydrated(true)
      },
    }
  )
)
// Browser-side demo auth (demo mode only). Stores the signed-in demo user in a cookie the server reads.

import { DEMO_USER } from "./seed"
import { DEMO_COOKIE, demoUserFromSeed, type DemoUser } from "./mock-client"

function setUserCookie(user: DemoUser | null) {
  if (user) {
    document.cookie = `${DEMO_COOKIE}=${encodeURIComponent(JSON.stringify(user))}; path=/; max-age=86400; samesite=lax`
  } else {
    document.cookie = `${DEMO_COOKIE}=; path=/; max-age=0; samesite=lax`
  }
}

export function createDemoBrowserClient() {
  return {
    auth: {
      async signInWithPassword({ email, password }: { email: string; password: string }) {
        if (email.trim().toLowerCase() === DEMO_USER.email && password === DEMO_USER.password) {
          const user = demoUserFromSeed()
          setUserCookie(user)
          return { data: { user }, error: null }
        }
        return {
          data: { user: null },
          error: { message: `Demo mode: sign in with ${DEMO_USER.email} / ${DEMO_USER.password}` },
        }
      },
      async signUp({
        email,
        options,
      }: {
        email: string
        password: string
        options?: { data?: { full_name?: string; company_name?: string }; emailRedirectTo?: string }
      }) {
        // Demo sign-up: a fresh user with no startup yet, so they go through onboarding.
        const user: DemoUser = {
          id: `demo-${Date.now()}`,
          email,
          user_metadata: { full_name: options?.data?.full_name, company_name: options?.data?.company_name },
        }
        setUserCookie(user)
        return { data: { user, session: {} }, error: null }
      },
      async signOut() {
        setUserCookie(null)
        return { error: null }
      },
    },
  }
}

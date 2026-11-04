import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { createDemoServerClient, DEMO_COOKIE, isDemoMode } from "@/lib/demo/mock-client"

export async function createClient() {
  const cookieStore = await cookies()

  // Demo mode: no Supabase keys configured, use the seeded in-memory mock.
  if (isDemoMode()) {
    return createDemoServerClient(cookieStore.get(DEMO_COOKIE)?.value) as unknown as ReturnType<typeof createServerClient>
  }

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing
          // user sessions.
        }
      },
    },
  })
}

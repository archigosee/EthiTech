import { createBrowserClient } from "@supabase/ssr"
import { createDemoBrowserClient } from "@/lib/demo/browser-client"
import { isDemoMode } from "@/lib/demo/mock-client"

let client: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  if (client) return client

  // Demo mode: cookie-based demo auth instead of Supabase.
  if (isDemoMode()) {
    client = createDemoBrowserClient() as unknown as ReturnType<typeof createBrowserClient>
    return client
  }

  client = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

  return client
}

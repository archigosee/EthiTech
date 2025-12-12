"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function updateSettings(
  startupId: string,
  formData: {
    currency?: string
    fiscal_year_start?: number
    alert_thresholds?: any
    custom_kpis?: any
  },
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  // Verify user owns the startup
  const { data: startup } = await supabase
    .from("startups")
    .select("id")
    .eq("id", startupId)
    .eq("user_id", user.id)
    .single()

  if (!startup) {
    return { error: "Startup not found or unauthorized" }
  }

  const { data, error } = await supabase
    .from("settings")
    .upsert({ startup_id: startupId, ...formData })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/settings")
  revalidatePath("/dashboard")

  return { data }
}

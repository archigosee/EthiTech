"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function addMetrics(formData: {
  startup_id: string
  metric_date: string
  revenue?: number
  expenses?: number
  profit?: number
  users_total?: number
  users_active?: number
  users_new?: number
  mrr?: number
  arr?: number
  burn_rate?: number
  runway_months?: number
}) {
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
    .eq("id", formData.startup_id)
    .eq("user_id", user.id)
    .single()

  if (!startup) {
    return { error: "Startup not found or unauthorized" }
  }

  const { data, error } = await supabase.from("metrics").upsert(formData).select().single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/dashboard")
  revalidatePath("/finance")
  revalidatePath("/growth")

  return { data }
}

export async function getMetricsByStartup(startupId: string, limit = 12) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("metrics")
    .select("*")
    .eq("startup_id", startupId)
    .order("metric_date", { ascending: false })
    .limit(limit)

  if (error) {
    return { error: error.message }
  }

  return { data }
}

"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function addFundingRound(formData: {
  startup_id: string
  round_type: string
  amount: number
  valuation?: number
  investors?: string[]
  round_date: string
  notes?: string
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

  const { data, error } = await supabase.from("funding_rounds").insert(formData).select().single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/dashboard")
  revalidatePath("/finance")

  return { data }
}

export async function getFundingByStartup(startupId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("funding_rounds")
    .select("*")
    .eq("startup_id", startupId)
    .order("round_date", { ascending: false })

  if (error) {
    return { error: error.message }
  }

  return { data }
}

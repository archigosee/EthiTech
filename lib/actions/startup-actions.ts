"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function createStartup(formData: {
  name: string
  industry: string
  stage: string
  founded_date: string
  location: string
  description: string
  website?: string
  employees_count: number
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("startups")
    .insert({
      user_id: user.id,
      ...formData,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // Create default settings for the startup
  await supabase.from("settings").insert({
    startup_id: data.id,
    currency: "ETB",
    fiscal_year_start: 1,
  })

  revalidatePath("/dashboard")
  revalidatePath("/settings")

  return { data }
}

export async function updateStartup(
  startupId: string,
  formData: {
    name?: string
    industry?: string
    stage?: string
    founded_date?: string
    location?: string
    description?: string
    website?: string
    employees_count?: number
  },
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("startups")
    .update(formData)
    .eq("id", startupId)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/dashboard")
  revalidatePath("/settings")

  return { data }
}

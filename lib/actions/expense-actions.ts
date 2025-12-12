"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function addExpense(formData: {
  startup_id: string
  category: string
  amount: number
  description?: string
  expense_date: string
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

  const { data, error } = await supabase.from("expenses").insert(formData).select().single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/finance")
  revalidatePath("/operations")

  return { data }
}

export async function getExpensesByStartup(startupId: string, limit = 50) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .eq("startup_id", startupId)
    .order("expense_date", { ascending: false })
    .limit(limit)

  if (error) {
    return { error: error.message }
  }

  return { data }
}

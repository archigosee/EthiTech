"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function getAlertsByStartup(startupId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase
    .from("alerts")
    .select("*")
    .eq("startup_id", startupId)
    .order("created_at", { ascending: false })
    .limit(50)

  if (error) {
    return { error: error.message }
  }

  return { data }
}

export async function markAlertAsRead(alertId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { data, error } = await supabase.from("alerts").update({ is_read: true }).eq("id", alertId).select().single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/dashboard")

  return { data }
}

export async function markAllAlertsAsRead(startupId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const { error } = await supabase
    .from("alerts")
    .update({ is_read: true })
    .eq("startup_id", startupId)
    .eq("is_read", false)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/dashboard")

  return { success: true }
}

export async function checkMetricsAndGenerateAlerts(startupId: string, metrics: any, settings: any) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const alerts = []

  // Check burn rate threshold
  if (
    settings?.alert_thresholds?.burn_rate_threshold &&
    metrics.burn_rate &&
    metrics.burn_rate > settings.alert_thresholds.burn_rate_threshold
  ) {
    alerts.push({
      startup_id: startupId,
      alert_type: "burn_rate",
      severity: "critical",
      message: `Burn rate (${metrics.burn_rate.toLocaleString()}) exceeds threshold (${settings.alert_thresholds.burn_rate_threshold.toLocaleString()})`,
      metric_value: metrics.burn_rate,
      threshold_value: settings.alert_thresholds.burn_rate_threshold,
    })
  }

  // Check runway threshold
  if (
    settings?.alert_thresholds?.runway_threshold &&
    metrics.runway_months &&
    metrics.runway_months < settings.alert_thresholds.runway_threshold
  ) {
    alerts.push({
      startup_id: startupId,
      alert_type: "low_runway",
      severity: "critical",
      message: `Runway (${metrics.runway_months} months) is below threshold (${settings.alert_thresholds.runway_threshold} months)`,
      metric_value: metrics.runway_months,
      threshold_value: settings.alert_thresholds.runway_threshold,
    })
  }

  // Check negative profit
  if (metrics.revenue && metrics.expenses && metrics.expenses > metrics.revenue) {
    alerts.push({
      startup_id: startupId,
      alert_type: "negative_profit",
      severity: "warning",
      message: `Expenses (${metrics.expenses.toLocaleString()}) exceed revenue (${metrics.revenue.toLocaleString()})`,
      metric_value: metrics.expenses - metrics.revenue,
      threshold_value: 0,
    })
  }

  // Insert alerts if any
  if (alerts.length > 0) {
    const { error } = await supabase.from("alerts").insert(alerts)

    if (error) {
      return { error: error.message }
    }

    revalidatePath("/dashboard")
  }

  return { count: alerts.length }
}

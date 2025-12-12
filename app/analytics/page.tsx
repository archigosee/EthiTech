import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent } from "@/components/ui/card"
import { HealthScoreCard } from "@/components/analytics/health-score-card"
import { MetricsBreakdown } from "@/components/analytics/metrics-breakdown"
import { GrowthProjections } from "@/components/analytics/growth-projections"
import { FinancialAnalysis } from "@/components/analytics/financial-analysis"
import { calculateHealthScore, getHealthStatus, getRecommendations } from "@/lib/utils/health-score"

export default async function AnalyticsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch startup
  const { data: startup } = await supabase.from("startups").select("*").eq("user_id", user.id).single()

  if (!startup) {
    return (
      <DashboardLayout user={user}>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Analytics & Health Score</h1>
            <p className="mt-2 text-muted-foreground">Comprehensive analysis of your startup's performance</p>
          </div>
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">Please set up your startup profile first.</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  // Fetch latest metrics
  const { data: latestMetrics } = await supabase
    .from("metrics")
    .select("*")
    .eq("startup_id", startup.id)
    .order("metric_date", { ascending: false })
    .limit(1)
    .single()

  // Fetch historical metrics for analysis
  const { data: historicalMetrics } = await supabase
    .from("metrics")
    .select("*")
    .eq("startup_id", startup.id)
    .order("metric_date", { ascending: false })
    .limit(12)

  // Calculate growth rate
  let growthRate = 0
  if (historicalMetrics && historicalMetrics.length >= 2) {
    const current = historicalMetrics[0].revenue || 0
    const previous = historicalMetrics[1].revenue || 0
    if (previous > 0) {
      growthRate = ((current - previous) / previous) * 100
    }
  }

  const healthScore = latestMetrics
    ? calculateHealthScore({
        revenue: latestMetrics.revenue,
        expenses: latestMetrics.expenses,
        users_total: latestMetrics.users_total,
        users_active: latestMetrics.users_active,
        mrr: latestMetrics.mrr,
        burn_rate: latestMetrics.burn_rate,
        runway_months: latestMetrics.runway_months,
        growth_rate: growthRate,
      })
    : 0

  const healthStatus = getHealthStatus(healthScore)
  const recommendations = latestMetrics ? getRecommendations(latestMetrics) : []

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics & Health Score</h1>
          <p className="mt-2 text-muted-foreground">Comprehensive analysis of your startup's performance</p>
        </div>

        {/* Health Score */}
        <HealthScoreCard score={healthScore} status={healthStatus} recommendations={recommendations} />

        {/* Metrics Breakdown */}
        <MetricsBreakdown metrics={latestMetrics} growthRate={growthRate} />

        {/* Financial Analysis & Growth Projections */}
        <div className="grid gap-6 lg:grid-cols-2">
          <FinancialAnalysis startupId={startup.id} />
          <GrowthProjections startupId={startup.id} historicalMetrics={historicalMetrics || []} />
        </div>
      </div>
    </DashboardLayout>
  )
}

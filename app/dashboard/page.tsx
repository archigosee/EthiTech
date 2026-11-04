import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { RevenueChart } from "@/components/charts/revenue-chart"
import { UserGrowthChart } from "@/components/charts/user-growth-chart"
import { RecordData } from "@/components/forms/record-data"
import { DollarSign, Users, TrendingUp, Clock, Target, Rocket } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch user's startup data
  const { data: startups } = await supabase.from("startups").select("*").eq("user_id", user.id).single()

  // Fetch latest metrics if startup exists
  let latestMetrics: any = null
  let prevMetrics: any = null
  if (startups) {
    const { data: metrics } = await supabase
      .from("metrics")
      .select("*")
      .eq("startup_id", startups.id)
      .order("metric_date", { ascending: false })
      .limit(2)

    latestMetrics = metrics?.[0] ?? null
    prevMetrics = metrics?.[1] ?? null
  }
  const mom = (k: string) => {
    const a = Number(latestMetrics?.[k] || 0)
    const b = Number(prevMetrics?.[k] || 0)
    return b ? Math.round(((a - b) / b) * 1000) / 10 : 0
  }
  // Remount the client charts when metrics change so they refetch.
  const chartKey = `${latestMetrics?.id ?? "none"}-${latestMetrics?.updated_at ?? ""}`

  return (
    <DashboardLayout user={user} startupId={startups?.id}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">Dashboard Overview</h1>
          <p className="mt-2 text-muted-foreground">
            Track your startup's key performance indicators and growth metrics
          </p>
        </div>

        {!startups ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <h3 className="text-lg font-semibold mb-2">Welcome to EthioTech Dashboard!</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Get started by setting up your startup profile and adding your first metrics.
                </p>
                <Link href="/settings">
                  <Button>Setup Your Startup</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard
                title="Monthly Revenue"
                value={latestMetrics?.revenue ? `ETB ${latestMetrics.revenue.toLocaleString()}` : "ETB 0"}
                change={mom("revenue")}
                changeLabel="vs last month"
                icon={DollarSign}
              />
              <StatCard
                title="Active Users"
                value={latestMetrics?.users_active?.toLocaleString() || "0"}
                change={mom("users_active")}
                changeLabel="vs last month"
                icon={Users}
              />
              <StatCard title="CAC" value="ETB 45" change={-8.2} changeLabel="vs last month" icon={Target} />
              <StatCard title="LTV" value="ETB 680" change={15.3} changeLabel="vs last month" icon={TrendingUp} />
              <StatCard
                title="Burn Rate"
                value={latestMetrics?.burn_rate ? `ETB ${latestMetrics.burn_rate.toLocaleString()}/mo` : "ETB 0/mo"}
                change={mom("burn_rate")}
                changeLabel="vs last month"
                icon={Clock}
              />
              <StatCard
                title="Runway"
                value={latestMetrics?.runway_months ? `${latestMetrics.runway_months} months` : "N/A"}
                change={Number(latestMetrics?.runway_months || 0) - Number(prevMetrics?.runway_months || 0)}
                changeUnit=" mo"
                changeLabel="vs last month"
                icon={Rocket}
              />
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <RevenueChart key={`rev-${chartKey}`} startupId={startups.id} />
              <UserGrowthChart key={`usr-${chartKey}`} startupId={startups.id} />
            </div>

            <RecordData startupId={startups.id} />
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

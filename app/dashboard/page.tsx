import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { RevenueChart } from "@/components/charts/revenue-chart"
import { UserGrowthChart } from "@/components/charts/user-growth-chart"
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
  let latestMetrics = null
  if (startups) {
    const { data: metrics } = await supabase
      .from("metrics")
      .select("*")
      .eq("startup_id", startups.id)
      .order("metric_date", { ascending: false })
      .limit(1)
      .single()

    latestMetrics = metrics
  }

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
                change={12.5}
                changeLabel="vs last month"
                icon={DollarSign}
              />
              <StatCard
                title="Active Users"
                value={latestMetrics?.users_active?.toLocaleString() || "0"}
                change={23.8}
                changeLabel="vs last month"
                icon={Users}
              />
              <StatCard title="CAC" value="ETB 45" change={-8.2} changeLabel="vs last month" icon={Target} />
              <StatCard title="LTV" value="ETB 680" change={15.3} changeLabel="vs last month" icon={TrendingUp} />
              <StatCard
                title="Burn Rate"
                value={latestMetrics?.burn_rate ? `ETB ${latestMetrics.burn_rate.toLocaleString()}/mo` : "ETB 0/mo"}
                change={-5.1}
                changeLabel="vs last month"
                icon={Clock}
              />
              <StatCard
                title="Runway"
                value={latestMetrics?.runway_months ? `${latestMetrics.runway_months} months` : "N/A"}
                change={2.5}
                changeLabel="vs last month"
                icon={Rocket}
              />
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <RevenueChart startupId={startups.id} />
              <UserGrowthChart startupId={startups.id} />
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

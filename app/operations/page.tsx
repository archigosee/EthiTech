import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Target, Bell, UsersIcon, Activity } from "lucide-react"

const num = (n: number) => Math.round(n).toLocaleString("en-US")
const compact = (n: number) =>
  Math.abs(n) >= 1_000_000 ? `ETB ${(n / 1_000_000).toFixed(1)}M` : Math.abs(n) >= 1000 ? `ETB ${Math.round(n / 1000)}K` : `ETB ${num(n)}`
const pct = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 1000) / 10 : 0)
const monthName = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
const dateName = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
const goalValue = (g: any, v: number) => (g.metric_type === "revenue" || g.metric_type === "funding" ? compact(v) : num(v))

export default async function OperationsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: startup } = await supabase.from("startups").select("*").eq("user_id", user.id).single()
  if (!startup) {
    return (
      <DashboardLayout user={user}>
        <Card>
          <CardContent className="py-10 text-center">
            <h3 className="mb-2 text-lg font-semibold">Set up your startup first</h3>
            <p className="mb-6 text-muted-foreground">Operations tracking needs a startup profile.</p>
            <Link href="/settings">
              <Button>Setup Your Startup</Button>
            </Link>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  const [{ data: metricsRaw }, { data: goalsRaw }, { data: alertsRaw }] = await Promise.all([
    supabase.from("metrics").select("*").eq("startup_id", startup.id).order("metric_date", { ascending: false }).limit(6),
    supabase.from("goals").select("*").eq("startup_id", startup.id).order("target_date", { ascending: true }),
    supabase.from("alerts").select("*").eq("startup_id", startup.id).order("created_at", { ascending: false }),
  ])
  const metrics: any[] = metricsRaw ?? []
  const goals: any[] = goalsRaw ?? []
  const alerts: any[] = alertsRaw ?? []
  const latest = metrics[0]
  const prev = metrics[1]

  const team = Number(startup.employees_count || 0)
  const revPerHead = team && latest ? Number(latest.revenue || 0) / team : 0
  const prevRevPerHead = team && prev ? Number(prev.revenue || 0) / team : 0
  const openAlerts = alerts.filter((a) => !a.is_read)
  const doneGoals = goals.filter((g) => g.status === "completed" || Number(g.current_value) >= Number(g.target_value)).length
  const runway = latest ? Number(latest.runway_months || 0) : 0
  const prevRunway = prev ? Number(prev.runway_months || 0) : 0

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">Operations Dashboard</h1>
          <p className="mt-2 text-muted-foreground">{startup.name}: goals, open alerts, team efficiency and monthly operations</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Team Members" value={num(team)} icon={UsersIcon} />
          <StatCard
            title="Revenue per Employee"
            value={compact(revPerHead)}
            change={pct(revPerHead, prevRevPerHead)}
            changeLabel="vs last month"
            icon={Activity}
          />
          <StatCard
            title="Open Alerts"
            value={num(openAlerts.length)}
            icon={Bell}
          />
          <StatCard
            title="Runway"
            value={latest ? `${runway} mo` : "n/a"}
            change={runway - prevRunway}
            changeUnit=" mo"
            changeLabel="vs last month"
            icon={Target}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Goals</h3>
              <p className="text-sm text-muted-foreground">
                {doneGoals} of {goals.length} reached
              </p>
            </div>
            {goals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No goals yet.</p>
            ) : (
              <div className="space-y-4">
                {goals.map((g) => {
                  const target = Number(g.target_value || 0)
                  const current = Number(g.current_value || 0)
                  const progress = target ? Math.min(100, Math.round((current / target) * 100)) : 0
                  const done = g.status === "completed" || progress >= 100
                  return (
                    <div key={g.id} className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-card-foreground">{g.title}</span>
                        <Badge variant={done ? "secondary" : "outline"} className="text-xs">
                          {done ? "completed" : `due ${dateName(g.target_date)}`}
                        </Badge>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-secondary">
                        <div className="h-full bg-chart-2" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {goalValue(g, current)} / {goalValue(g, target)} ({progress}%)
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-card-foreground">Open Alerts</h3>
                <p className="text-sm text-muted-foreground">Unread alerts that need attention</p>
              </div>
              <Link href="/alerts">
                <Button variant="outline" size="sm">
                  View all
                </Button>
              </Link>
            </div>
            {openAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No open alerts. All clear.</p>
            ) : (
              <div className="space-y-3">
                {openAlerts.slice(0, 5).map((a) => (
                  <div key={a.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={a.severity === "critical" ? "destructive" : a.severity === "warning" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {a.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{dateName(a.created_at)}</span>
                    </div>
                    <p className="mt-1 text-sm text-card-foreground">{a.message}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-card-foreground">Monthly Operations</h3>
            <p className="text-sm text-muted-foreground">Last {metrics.length} recorded months</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Month</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Revenue</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Expenses</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Profit</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Burn</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Runway</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((m) => {
                  const profit = Number(m.profit ?? Number(m.revenue || 0) - Number(m.expenses || 0))
                  return (
                    <tr key={m.id} className="border-b border-border last:border-0">
                      <td className="py-3 text-sm font-medium text-card-foreground">{monthName(m.metric_date)}</td>
                      <td className="py-3 text-right text-sm text-card-foreground">{compact(Number(m.revenue || 0))}</td>
                      <td className="py-3 text-right text-sm text-card-foreground">{compact(Number(m.expenses || 0))}</td>
                      <td className={`py-3 text-right text-sm font-semibold ${profit >= 0 ? "text-chart-2" : "text-destructive"}`}>
                        {compact(profit)}
                      </td>
                      <td className="py-3 text-right text-sm text-card-foreground">{compact(Number(m.burn_rate || 0))}</td>
                      <td className="py-3 text-right text-sm text-card-foreground">{Number(m.runway_months || 0)} mo</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}

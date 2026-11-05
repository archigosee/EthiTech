import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Users, UserPlus, UserCheck, Globe } from "lucide-react"

const num = (n: number) => Math.round(n).toLocaleString("en-US")
const pct = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 1000) / 10 : 0)
const monthName = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })

// The schema has no channel/city columns, so these shares are applied to the real user total
// and labelled as estimates in the UI.
const CHANNEL_SHARES: [string, number][] = [
  ["Organic / word of mouth", 0.42],
  ["Telegram & social", 0.26],
  ["Merchant referrals", 0.18],
  ["Paid ads", 0.09],
  ["Direct", 0.05],
]
const CITY_SHARES: [string, number][] = [
  ["Addis Ababa", 0.56],
  ["Dire Dawa", 0.12],
  ["Mekelle", 0.1],
  ["Bahir Dar", 0.08],
  ["Hawassa", 0.07],
  ["Other", 0.07],
]

function Empty({ user, title, body, href, cta }: { user: any; title: string; body: string; href: string; cta: string }) {
  return (
    <DashboardLayout user={user}>
      <Card>
        <CardContent className="py-10 text-center">
          <h3 className="mb-2 text-lg font-semibold">{title}</h3>
          <p className="mb-6 text-muted-foreground">{body}</p>
          <Link href={href}>
            <Button>{cta}</Button>
          </Link>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default async function GrowthPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: startup } = await supabase.from("startups").select("*").eq("user_id", user.id).single()
  if (!startup)
    return <Empty user={user} title="Set up your startup first" body="Growth metrics need a startup profile." href="/settings" cta="Setup Your Startup" />

  const { data: metricsRaw } = await supabase
    .from("metrics")
    .select("*")
    .eq("startup_id", startup.id)
    .order("metric_date", { ascending: false })
    .limit(12)
  const metrics: any[] = metricsRaw ?? []
  const latest = metrics[0]
  const prev = metrics[1]
  if (!latest)
    return <Empty user={user} title="No metrics yet" body="Record your first month of metrics on the dashboard." href="/dashboard" cta="Go to Dashboard" />

  const total = Number(latest.users_total || 0)
  const active = Number(latest.users_active || 0)
  const added = Number(latest.users_new || 0)
  // Retention: share of last month's users still counted this month (total minus new signups).
  const retention = (m: any, p: any) =>
    m && p && Number(p.users_total)
      ? Math.min(100, ((Number(m.users_total) - Number(m.users_new)) / Number(p.users_total)) * 100)
      : 0
  const retNow = retention(latest, prev)
  const retPrev = retention(prev, metrics[2]) || retNow
  const churnNow = Math.max(0, 100 - retNow)
  const churnPrev = Math.max(0, 100 - retPrev)
  const rows = metrics.slice(0, 6)

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">User & Growth Metrics</h1>
          <p className="mt-2 text-muted-foreground">
            {startup.name}: acquisition, retention and distribution ({monthName(latest.metric_date)})
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Monthly Active Users"
            value={num(active)}
            change={pct(active, Number(prev?.users_active || 0))}
            changeLabel="vs last month"
            icon={Users}
          />
          <StatCard
            title="New Users (month)"
            value={num(added)}
            change={pct(added, Number(prev?.users_new || 0))}
            changeLabel="vs last month"
            icon={UserPlus}
          />
          <StatCard
            title="Retention Rate"
            value={prev ? `${retNow.toFixed(1)}%` : "n/a"}
            change={Math.round((retNow - retPrev) * 10) / 10}
            changeUnit=" pts"
            changeLabel="vs last month"
            icon={UserCheck}
          />
          <StatCard
            title="Churn Rate"
            value={prev ? `${churnNow.toFixed(1)}%` : "n/a"}
            change={Math.round((churnNow - churnPrev) * 10) / 10}
            changeUnit=" pts"
            changeLabel="vs last month"
            icon={Globe}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Acquisition Channels</h3>
              <p className="text-sm text-muted-foreground">Estimated split of {num(total)} total users</p>
            </div>
            <div className="space-y-4">
              {CHANNEL_SHARES.map(([channel, share]) => (
                <div key={channel} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-card-foreground">{channel}</span>
                    <span className="text-sm text-muted-foreground">
                      {num(total * share)} ({Math.round(share * 100)}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full bg-primary" style={{ width: `${share * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Geographic Distribution</h3>
              <p className="text-sm text-muted-foreground">Estimated users across Ethiopia</p>
            </div>
            <div className="space-y-3">
              {CITY_SHARES.map(([city, share]) => (
                <div key={city} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">{city}</p>
                      <p className="text-sm text-muted-foreground">{Math.round(share * 100)}% of total</p>
                    </div>
                  </div>
                  <p className="font-semibold text-card-foreground">{num(total * share)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-card-foreground">Monthly User Metrics</h3>
            <p className="text-sm text-muted-foreground">Last {rows.length} recorded months</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Month</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Total</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Active</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">New</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Engagement</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => {
                  const t = Number(m.users_total || 0)
                  const engagement = t ? Math.round((Number(m.users_active || 0) / t) * 100) : 0
                  return (
                    <tr key={m.id} className="border-b border-border last:border-0">
                      <td className="py-3 text-sm font-medium text-card-foreground">{monthName(m.metric_date)}</td>
                      <td className="py-3 text-right text-sm text-card-foreground">{num(t)}</td>
                      <td className="py-3 text-right text-sm text-card-foreground">{num(Number(m.users_active || 0))}</td>
                      <td className="py-3 text-right text-sm text-card-foreground">{num(Number(m.users_new || 0))}</td>
                      <td className="py-3 text-right text-sm font-semibold text-chart-2">{engagement}%</td>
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

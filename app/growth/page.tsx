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

type Segment = { label: string; users: number; prev: number | null; share: number }

// Latest-month user_segments rows for one dimension, with the previous month for MoM change.
function segmentsFor(rows: any[], dimension: string, asOf: string, prevAsOf?: string): Segment[] {
  const byMonth = (d: string) => rows.filter((r) => r.dimension === dimension && String(r.as_of).slice(0, 10) === d)
  const now = byMonth(asOf)
  const before = prevAsOf ? byMonth(prevAsOf) : []
  const total = now.reduce((a, r) => a + Number(r.users || 0), 0)
  return now
    .map((r) => {
      const p = before.find((b) => b.label === r.label)
      const users = Number(r.users || 0)
      return { label: r.label, users, prev: p ? Number(p.users || 0) : null, share: total ? users / total : 0 }
    })
    .sort((a, b) => b.users - a.users)
}

function Change({ s }: { s: Segment }) {
  if (s.prev === null) return null
  const c = pct(s.users, s.prev)
  return (
    <span className={c >= 0 ? "text-emerald-600" : "text-red-600"}>
      {c >= 0 ? "+" : ""}
      {c}%
    </span>
  )
}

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
  const { data: segRaw } = await supabase.from("user_segments").select("*").eq("startup_id", startup.id)
  const latestDate = String(latest.metric_date).slice(0, 10)
  const prevDate = prev ? String(prev.metric_date).slice(0, 10) : undefined
  const channels = segmentsFor(segRaw ?? [], "channel", latestDate, prevDate)
  const cities = segmentsFor(segRaw ?? [], "city", latestDate, prevDate)
  const asOfLabel = monthName(latest.metric_date)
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
              <p className="text-sm text-muted-foreground">
                {channels.length
                  ? `${num(channels.reduce((a, c) => a + c.users, 0))} users by signup channel, ${asOfLabel}`
                  : "No channel data for the latest month"}
              </p>
            </div>
            <div className="space-y-4">
              {channels.map((c) => (
                <div key={c.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-card-foreground">{c.label}</span>
                    <span className="text-sm text-muted-foreground">
                      {num(c.users)} ({Math.round(c.share * 100)}%) <Change s={c} />
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full bg-primary" style={{ width: `${c.share * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Geographic Distribution</h3>
              <p className="text-sm text-muted-foreground">
                {cities.length ? `Users by city, ${asOfLabel}` : "No city data for the latest month"}
              </p>
            </div>
            <div className="space-y-3">
              {cities.map((c) => (
                <div key={c.label} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">{c.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {Math.round(c.share * 100)}% of total <Change s={c} />
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-card-foreground">{num(c.users)}</p>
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

import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { ExpenseBreakdown } from "@/components/charts/expense-breakdown"
import { RecordData } from "@/components/forms/record-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { DollarSign, TrendingUp, CreditCard, Rocket } from "lucide-react"

const etb = (n: number) => `ETB ${Math.round(n).toLocaleString("en-US")}`
const compact = (n: number) =>
  n >= 1_000_000 ? `ETB ${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `ETB ${Math.round(n / 1000)}K` : etb(n)
const pct = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 1000) / 10 : 0)
const label = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase())
const monthName = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })

export default async function FinancePage() {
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
            <p className="mb-6 text-muted-foreground">Finance tracking needs a startup profile.</p>
            <Link href="/settings">
              <Button>Setup Your Startup</Button>
            </Link>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  const [{ data: metricsRaw }, { data: expensesRaw }, { data: fundingRaw }] = await Promise.all([
    supabase.from("metrics").select("*").eq("startup_id", startup.id).order("metric_date", { ascending: false }).limit(12),
    supabase.from("expenses").select("*").eq("startup_id", startup.id).order("expense_date", { ascending: false }).limit(50),
    supabase.from("funding_rounds").select("*").eq("startup_id", startup.id).order("round_date", { ascending: false }),
  ])
  const metrics: any[] = metricsRaw ?? []
  const expenses: any[] = expensesRaw ?? []
  const funding: any[] = fundingRaw ?? []

  const latest = metrics[0]
  const prev = metrics[1]
  const yearAgo = metrics[metrics.length - 1]
  const totalFunding = funding.reduce((n, r) => n + Number(r.amount || 0), 0)
  const byCategory = Object.entries(
    expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + Number(e.amount || 0)
      return acc
    }, {}),
  )
    .map(([name, value]) => ({ name: label(name), value }))
    .sort((a, b) => b.value - a.value)

  return (
    <DashboardLayout user={user} startupId={startup.id}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">Finance & Funding</h1>
          <p className="mt-2 text-muted-foreground">Monitor your financial health, funding rounds, and cash flow</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Funding"
            value={compact(totalFunding)}
            change={funding.length}
            changeUnit=""
            changeLabel={funding.length === 1 ? "round" : "rounds"}
            icon={DollarSign}
          />
          <StatCard
            title="Monthly Burn"
            value={latest ? compact(Number(latest.burn_rate || 0)) : "N/A"}
            change={latest && prev ? pct(Number(latest.burn_rate), Number(prev.burn_rate)) : 0}
            changeLabel="vs last month"
            icon={TrendingUp}
          />
          <StatCard
            title="Runway"
            value={latest?.runway_months ? `${latest.runway_months} months` : "N/A"}
            change={latest && prev ? Number(latest.runway_months || 0) - Number(prev.runway_months || 0) : 0}
            changeUnit=" mo"
            changeLabel="vs last month"
            icon={Rocket}
          />
          <StatCard
            title="Revenue Growth"
            value={latest && yearAgo ? `${pct(Number(latest.revenue), Number(yearAgo.revenue))}%` : "N/A"}
            change={latest && prev ? pct(Number(latest.revenue), Number(prev.revenue)) : 0}
            changeLabel={`MoM, over ${metrics.length} months`}
            icon={CreditCard}
          />
        </div>

        <RecordData startupId={startup.id} defaultTab="expense" />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Funding Rounds</h3>
              <p className="text-sm text-muted-foreground">Investment history</p>
            </div>
            {funding.length === 0 ? (
              <p className="text-sm text-muted-foreground">No funding rounds yet. Add one above.</p>
            ) : (
              <div className="space-y-4">
                {funding.map((round) => (
                  <div key={round.id} className="flex items-center justify-between rounded-lg border border-border p-4">
                    <div>
                      <p className="font-semibold text-card-foreground">{label(round.round_type)}</p>
                      <p className="text-sm text-muted-foreground">{(round.investors ?? []).join(", ") || "Investors not listed"}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">{compact(Number(round.amount))}</p>
                      <p className="text-sm text-muted-foreground">{monthName(round.round_date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <ExpenseBreakdown items={byCategory} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Recent Cash Flow</h3>
              <p className="text-sm text-muted-foreground">Last {Math.min(metrics.length, 6)} months from recorded metrics</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Month</th>
                    <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Revenue</th>
                    <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Expenses</th>
                    <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.slice(0, 6).map((row) => {
                    const net = Number(row.revenue || 0) - Number(row.expenses || 0)
                    return (
                      <tr key={row.id} className="border-b border-border last:border-0">
                        <td className="py-3 text-sm font-medium text-card-foreground">{monthName(row.metric_date)}</td>
                        <td className="py-3 text-right text-sm text-chart-2">{etb(Number(row.revenue || 0))}</td>
                        <td className="py-3 text-right text-sm text-destructive">{etb(Number(row.expenses || 0))}</td>
                        <td className={`py-3 text-right text-sm font-semibold ${net < 0 ? "text-destructive" : "text-card-foreground"}`}>
                          {etb(net)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Recent Expenses</h3>
              <p className="text-sm text-muted-foreground">{expenses.length} recorded</p>
            </div>
            <div className="space-y-3">
              {expenses.slice(0, 8).map((e) => (
                <div key={e.id} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-card-foreground">{e.description || label(e.category)}</p>
                    <p className="text-xs text-muted-foreground">
                      {label(e.category)} · {e.expense_date}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{etb(Number(e.amount))}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

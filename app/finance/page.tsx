import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { ExpenseBreakdown } from "@/components/charts/expense-breakdown"
import { Card } from "@/components/ui/card"
import { DollarSign, TrendingUp, CreditCard, PiggyBank } from "lucide-react"

const fundingRounds = [
  { stage: "Seed", amount: "$500K", date: "Jan 2023", investors: "Local Angels" },
  { stage: "Pre-Series A", amount: "$1.2M", date: "Jun 2023", investors: "Ethiopian VC Fund" },
  { stage: "Series A", amount: "$3.5M", date: "Mar 2024", investors: "Pan-African VC" },
]

const cashFlowData = [
  { month: "Oct", inflow: 95000, outflow: 68000 },
  { month: "Nov", inflow: 102000, outflow: 72000 },
  { month: "Dec", inflow: 98000, outflow: 75000 },
]

export default function FinancePage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">Finance & Funding</h1>
          <p className="mt-2 text-muted-foreground">Monitor your financial health, funding rounds, and cash flow</p>
        </div>

        {/* Financial KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Funding" value="$5.2M" change={75} changeLabel="since inception" icon={DollarSign} />
          <StatCard title="Cash Balance" value="$580K" change={-5.2} changeLabel="vs last month" icon={PiggyBank} />
          <StatCard title="Monthly Burn" value="$32K" change={-3.8} changeLabel="vs last month" icon={TrendingUp} />
          <StatCard title="Revenue Growth" value="45%" change={8.5} changeLabel="YoY" icon={CreditCard} />
        </div>

        {/* Funding Rounds & Expense Breakdown */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Funding Rounds */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Funding Rounds</h3>
              <p className="text-sm text-muted-foreground">Investment history</p>
            </div>
            <div className="space-y-4">
              {fundingRounds.map((round, index) => (
                <div key={index} className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <p className="font-semibold text-card-foreground">{round.stage}</p>
                    <p className="text-sm text-muted-foreground">{round.investors}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">{round.amount}</p>
                    <p className="text-sm text-muted-foreground">{round.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Expense Breakdown */}
          <ExpenseBreakdown />
        </div>

        {/* Cash Flow Table */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-card-foreground">Recent Cash Flow</h3>
            <p className="text-sm text-muted-foreground">Last 3 months</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Month</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Inflow</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Outflow</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Net</th>
                </tr>
              </thead>
              <tbody>
                {cashFlowData.map((row, index) => (
                  <tr key={index} className="border-b border-border last:border-0">
                    <td className="py-3 text-sm font-medium text-card-foreground">{row.month}</td>
                    <td className="py-3 text-right text-sm text-chart-2">${row.inflow.toLocaleString()}</td>
                    <td className="py-3 text-right text-sm text-destructive">${row.outflow.toLocaleString()}</td>
                    <td className="py-3 text-right text-sm font-semibold text-card-foreground">
                      ${(row.inflow - row.outflow).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}

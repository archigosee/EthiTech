import { Card } from "@/components/ui/card"
import { TrendingUp, DollarSign, Users, Activity, Clock } from "lucide-react"

interface MetricsBreakdownProps {
  metrics: any
  growthRate: number
}

export function MetricsBreakdown({ metrics, growthRate }: MetricsBreakdownProps) {
  if (!metrics) {
    return (
      <Card className="p-6">
        <p className="text-sm text-muted-foreground">No metrics data available</p>
      </Card>
    )
  }

  const profitMargin = metrics.revenue ? ((metrics.revenue - metrics.expenses) / metrics.revenue) * 100 : 0
  const engagementRate = metrics.users_total ? (metrics.users_active / metrics.users_total) * 100 : 0
  const burnMultiple = metrics.mrr ? metrics.burn_rate / metrics.mrr : 0

  const breakdownItems = [
    {
      label: "Profit Margin",
      value: `${profitMargin.toFixed(1)}%`,
      icon: DollarSign,
      status: profitMargin > 20 ? "excellent" : profitMargin > 10 ? "good" : profitMargin > 0 ? "fair" : "poor",
      description: "Revenue minus expenses as percentage of revenue",
    },
    {
      label: "Growth Rate",
      value: `${growthRate > 0 ? "+" : ""}${growthRate.toFixed(1)}%`,
      icon: TrendingUp,
      status: growthRate > 30 ? "excellent" : growthRate > 15 ? "good" : growthRate > 5 ? "fair" : "poor",
      description: "Month-over-month revenue growth",
    },
    {
      label: "User Engagement",
      value: `${engagementRate.toFixed(1)}%`,
      icon: Users,
      status: engagementRate > 40 ? "excellent" : engagementRate > 30 ? "good" : engagementRate > 20 ? "fair" : "poor",
      description: "Active users as percentage of total users",
    },
    {
      label: "Burn Multiple",
      value: burnMultiple.toFixed(2),
      icon: Activity,
      status: burnMultiple < 1 ? "excellent" : burnMultiple < 2 ? "good" : burnMultiple < 3 ? "fair" : "poor",
      description: "Burn rate divided by monthly recurring revenue",
    },
    {
      label: "Runway",
      value: `${metrics.runway_months || 0} months`,
      icon: Clock,
      status:
        metrics.runway_months > 18
          ? "excellent"
          : metrics.runway_months > 12
            ? "good"
            : metrics.runway_months > 6
              ? "fair"
              : "poor",
      description: "Months of operation at current burn rate",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "excellent":
        return "text-chart-2 bg-chart-2/10"
      case "good":
        return "text-chart-1 bg-chart-1/10"
      case "fair":
        return "text-yellow-500 bg-yellow-500/10"
      case "poor":
        return "text-destructive bg-destructive/10"
      default:
        return "text-muted-foreground bg-muted"
    }
  }

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">Metrics Breakdown</h3>
        <p className="text-sm text-muted-foreground">Detailed analysis of key performance indicators</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {breakdownItems.map((item, index) => (
          <div key={index} className="rounded-lg border border-border p-4">
            <div className="flex items-start justify-between mb-2">
              <div className={`p-2 rounded-lg ${getStatusColor(item.status)}`}>
                <item.icon className="h-4 w-4" />
              </div>
              <span className={`text-xl font-bold ${getStatusColor(item.status).split(" ")[0]}`}>{item.value}</span>
            </div>
            <h4 className="font-semibold text-card-foreground text-sm">{item.label}</h4>
            <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}

"use client"

import { Card } from "@/components/ui/card"
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts"

interface GrowthProjectionsProps {
  startupId: string
  historicalMetrics: any[]
}

export function GrowthProjections({ startupId, historicalMetrics }: GrowthProjectionsProps) {
  // Calculate simple linear projection based on historical data
  const projectionData = []

  if (historicalMetrics && historicalMetrics.length >= 3) {
    // Get last 6 months of actual data
    const recent = historicalMetrics.slice(0, 6).reverse()

    // Calculate average growth rate
    let totalGrowth = 0
    let growthCount = 0

    for (let i = 1; i < recent.length; i++) {
      const current = recent[i].revenue || 0
      const previous = recent[i - 1].revenue || 0
      if (previous > 0) {
        totalGrowth += ((current - previous) / previous) * 100
        growthCount++
      }
    }

    const avgGrowthRate = growthCount > 0 ? totalGrowth / growthCount / 100 : 0.1

    // Add historical data
    recent.forEach((metric: any) => {
      projectionData.push({
        month: new Date(metric.metric_date).toLocaleDateString("en-US", { month: "short" }),
        actual: metric.revenue || 0,
        projected: null,
      })
    })

    // Project next 6 months
    const lastRevenue = recent[recent.length - 1].revenue || 0
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const lastDate = new Date(recent[recent.length - 1].metric_date)

    for (let i = 1; i <= 6; i++) {
      const projectedRevenue = lastRevenue * Math.pow(1 + avgGrowthRate, i)
      const futureDate = new Date(lastDate)
      futureDate.setMonth(futureDate.getMonth() + i)

      projectionData.push({
        month: months[futureDate.getMonth()],
        actual: null,
        projected: projectedRevenue,
      })
    }
  } else {
    // Not enough data for projections
    projectionData.push({ month: "N/A", actual: 0, projected: 0 })
  }

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">Growth Projections</h3>
        <p className="text-sm text-muted-foreground">6-month revenue forecast based on historical trends</p>
      </div>
      {historicalMetrics && historicalMetrics.length >= 3 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={projectionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
            <XAxis
              dataKey="month"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value / 1000}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="actual"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--chart-1))", r: 4 }}
              name="Actual"
            />
            <Line
              type="monotone"
              dataKey="projected"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "hsl(var(--chart-2))", r: 4 }}
              name="Projected"
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[300px] flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Not enough historical data for projections (minimum 3 months)</p>
        </div>
      )}
    </Card>
  )
}

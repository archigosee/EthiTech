"use client"

import { Card } from "@/components/ui/card"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts"
import { useEffect, useState } from "react"
import { getMetricsByStartup } from "@/lib/actions/metrics-actions"

interface FinancialAnalysisProps {
  startupId: string
}

export function FinancialAnalysis({ startupId }: FinancialAnalysisProps) {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMetricsByStartup(startupId, 12).then((result) => {
      if (result.data) {
        const chartData = result.data.reverse().map((metric: any) => ({
          month: new Date(metric.metric_date).toLocaleDateString("en-US", { month: "short" }),
          revenue: metric.revenue || 0,
          expenses: metric.expenses || 0,
          profit: (metric.revenue || 0) - (metric.expenses || 0),
        }))
        setData(chartData)
      }
      setLoading(false)
    })
  }, [startupId])

  if (loading) {
    return (
      <Card className="p-6">
        <div className="h-[340px] flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">Financial Analysis</h3>
        <p className="text-sm text-muted-foreground">Revenue, expenses, and profit trends</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
            </linearGradient>
          </defs>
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
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="hsl(var(--chart-1))"
            fill="url(#colorRevenue)"
            name="Revenue"
          />
          <Area
            type="monotone"
            dataKey="expenses"
            stroke="hsl(var(--chart-3))"
            fill="url(#colorExpenses)"
            name="Expenses"
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  )
}

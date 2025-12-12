"use client"

import { Card } from "@/components/ui/card"
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useEffect, useState } from "react"
import { getMetricsByStartup } from "@/lib/actions/metrics-actions"

interface UserGrowthChartProps {
  startupId?: string
}

export function UserGrowthChart({ startupId }: UserGrowthChartProps) {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (startupId) {
      getMetricsByStartup(startupId, 12).then((result) => {
        if (result.data) {
          const chartData = result.data.reverse().map((metric: any) => ({
            month: new Date(metric.metric_date).toLocaleDateString("en-US", { month: "short" }),
            users: metric.users_total || 0,
          }))
          setData(chartData)
        }
        setLoading(false)
      })
    } else {
      // Default demo data
      setData([
        { month: "Jan", users: 1200 },
        { month: "Feb", users: 1900 },
        { month: "Mar", users: 2400 },
        { month: "Apr", users: 3200 },
        { month: "May", users: 4100 },
        { month: "Jun", users: 5300 },
      ])
      setLoading(false)
    }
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
        <h3 className="text-lg font-semibold text-card-foreground">User Growth</h3>
        <p className="text-sm text-muted-foreground">Active users over time</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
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
            labelStyle={{ color: "hsl(var(--popover-foreground))" }}
          />
          <Line
            type="monotone"
            dataKey="users"
            stroke="hsl(var(--chart-2))"
            strokeWidth={2}
            dot={{ fill: "hsl(var(--chart-2))", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}

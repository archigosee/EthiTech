"use client"

import { Card } from "@/components/ui/card"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

const data = [
  { name: "Local VCs", value: 45, color: "hsl(var(--chart-1))" },
  { name: "International VCs", value: 30, color: "hsl(var(--chart-2))" },
  { name: "Angel Investors", value: 15, color: "hsl(var(--chart-3))" },
  { name: "Government", value: 10, color: "hsl(var(--chart-4))" },
]

export function InvestorNetworkChart() {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">Funding Sources</h3>
        <p className="text-sm text-muted-foreground">Distribution of investment by source type</p>
      </div>
      <div className="flex items-center justify-between">
        <ResponsiveContainer width="50%" height={200}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-2">
          {data.map((entry, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: entry.color }} />
                <span className="text-muted-foreground">{entry.name}</span>
              </div>
              <span className="font-medium text-card-foreground">{entry.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

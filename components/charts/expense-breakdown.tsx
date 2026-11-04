"use client"

import { Card } from "@/components/ui/card"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

const SAMPLE = [
  { name: "Salaries", value: 45, color: "hsl(var(--chart-1))" },
  { name: "Marketing", value: 20, color: "hsl(var(--chart-2))" },
  { name: "Infrastructure", value: 15, color: "hsl(var(--chart-3))" },
  { name: "Operations", value: 12, color: "hsl(var(--chart-4))" },
  { name: "Other", value: 8, color: "hsl(var(--chart-5))" },
]

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"]

// Pass real totals per category; falls back to sample percentages when none are given.
export function ExpenseBreakdown({ items }: { items?: { name: string; value: number }[] }) {
  const data = items?.length ? items.map((it, i) => ({ ...it, color: COLORS[i % COLORS.length] })) : SAMPLE
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">Expense Breakdown</h3>
        <p className="text-sm text-muted-foreground">{items?.length ? "Share of recorded expenses by category" : "Monthly expense distribution"}</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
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
    </Card>
  )
}

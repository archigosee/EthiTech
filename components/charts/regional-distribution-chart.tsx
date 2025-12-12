"use client"

import { Card } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const data = [
  { region: "Addis Ababa", startups: 156, funding: 95 },
  { region: "Oromia", startups: 34, funding: 18 },
  { region: "Amhara", startups: 22, funding: 12 },
  { region: "Tigray", startups: 15, funding: 8 },
  { region: "SNNPR", startups: 12, funding: 7 },
  { region: "Other", startups: 8, funding: 5 },
]

export function RegionalDistributionChart() {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">Regional Distribution</h3>
        <p className="text-sm text-muted-foreground">Startups and funding by Ethiopian region</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
          <XAxis
            dataKey="region"
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--popover))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
            }}
            labelStyle={{ color: "hsl(var(--popover-foreground))" }}
          />
          <Legend />
          <Bar dataKey="startups" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Startups" />
          <Bar dataKey="funding" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Funding (M ETB)" />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}

"use client"

import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { AlertCircle } from "lucide-react"

interface HealthScoreCardProps {
  score: number
  status: {
    label: string
    color: string
    description: string
  }
  recommendations: string[]
}

export function HealthScoreCard({ score, status, recommendations }: HealthScoreCardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-card-foreground">Startup Health Score</h3>
          <p className="text-sm text-muted-foreground">Overall performance indicator based on key metrics</p>
        </div>
        <div className="text-right">
          <div className={`text-4xl font-bold ${status.color}`}>{score}</div>
          <div className={`text-sm font-medium ${status.color}`}>{status.label}</div>
        </div>
      </div>

      <Progress value={score} className="h-3 mb-4" />

      <p className="text-sm text-muted-foreground mb-6">{status.description}</p>

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-card-foreground flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          Recommendations
        </h4>
        <ul className="space-y-2">
          {recommendations.map((rec, index) => (
            <li
              key={index}
              className="text-sm text-muted-foreground pl-6 relative before:content-['•'] before:absolute before:left-2"
            >
              {rec}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

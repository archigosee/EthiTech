// Calculate comprehensive startup health score (0-100)
export function calculateHealthScore(metrics: {
  revenue?: number
  expenses?: number
  users_total?: number
  users_active?: number
  mrr?: number
  burn_rate?: number
  runway_months?: number
  growth_rate?: number
}) {
  let score = 0
  let factors = 0

  // Financial Health (30 points)
  if (metrics.revenue !== undefined && metrics.expenses !== undefined) {
    const profitMargin = ((metrics.revenue - metrics.expenses) / metrics.revenue) * 100
    if (profitMargin > 20) score += 30
    else if (profitMargin > 10) score += 20
    else if (profitMargin > 0) score += 10
    else score += 0
    factors++
  }

  // Growth Rate (25 points)
  if (metrics.growth_rate !== undefined) {
    if (metrics.growth_rate > 30) score += 25
    else if (metrics.growth_rate > 15) score += 20
    else if (metrics.growth_rate > 5) score += 15
    else if (metrics.growth_rate > 0) score += 10
    else score += 0
    factors++
  }

  // User Engagement (20 points)
  if (metrics.users_total !== undefined && metrics.users_active !== undefined) {
    const engagementRate = (metrics.users_active / metrics.users_total) * 100
    if (engagementRate > 40) score += 20
    else if (engagementRate > 30) score += 15
    else if (engagementRate > 20) score += 10
    else score += 5
    factors++
  }

  // Runway (15 points)
  if (metrics.runway_months !== undefined) {
    if (metrics.runway_months > 18) score += 15
    else if (metrics.runway_months > 12) score += 12
    else if (metrics.runway_months > 6) score += 8
    else score += 3
    factors++
  }

  // Burn Rate Management (10 points)
  if (metrics.burn_rate !== undefined && metrics.mrr !== undefined) {
    const burnMultiple = metrics.burn_rate / metrics.mrr
    if (burnMultiple < 1) score += 10
    else if (burnMultiple < 2) score += 7
    else if (burnMultiple < 3) score += 4
    else score += 0
    factors++
  }

  // Normalize score if not all factors are present
  if (factors === 0) return 0
  return Math.round((score / factors) * (100 / 100))
}

export function getHealthStatus(score: number): { label: string; color: string; description: string } {
  if (score >= 80) {
    return {
      label: "Excellent",
      color: "text-chart-2",
      description: "Your startup is performing exceptionally well across all key metrics.",
    }
  } else if (score >= 60) {
    return {
      label: "Good",
      color: "text-chart-1",
      description: "Your startup is on a solid trajectory with room for improvement.",
    }
  } else if (score >= 40) {
    return {
      label: "Fair",
      color: "text-yellow-500",
      description: "Some areas need attention to improve overall health.",
    }
  } else {
    return {
      label: "Needs Attention",
      color: "text-destructive",
      description: "Critical metrics require immediate focus and action.",
    }
  }
}

export function getRecommendations(metrics: {
  revenue?: number
  expenses?: number
  users_active?: number
  users_total?: number
  runway_months?: number
  burn_rate?: number
  mrr?: number
}): string[] {
  const recommendations: string[] = []

  // Revenue vs Expenses
  if (metrics.revenue !== undefined && metrics.expenses !== undefined) {
    if (metrics.expenses > metrics.revenue) {
      recommendations.push("Focus on increasing revenue or reducing expenses to reach profitability")
    }
  }

  // User Engagement
  if (metrics.users_total !== undefined && metrics.users_active !== undefined) {
    const engagementRate = (metrics.users_active / metrics.users_total) * 100
    if (engagementRate < 25) {
      recommendations.push("User engagement is low - implement retention strategies and user feedback loops")
    }
  }

  // Runway
  if (metrics.runway_months !== undefined && metrics.runway_months < 6) {
    recommendations.push("Critical: Runway is below 6 months - prioritize fundraising or accelerate revenue growth")
  }

  // Burn Rate
  if (metrics.burn_rate !== undefined && metrics.mrr !== undefined) {
    const burnMultiple = metrics.burn_rate / metrics.mrr
    if (burnMultiple > 3) {
      recommendations.push("Burn rate is high relative to MRR - optimize spending and focus on unit economics")
    }
  }

  if (recommendations.length === 0) {
    recommendations.push("Keep up the great work! Continue monitoring your metrics closely")
  }

  return recommendations
}

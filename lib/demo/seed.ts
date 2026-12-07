// Demo seed data (fake startup, fake numbers). Used only when Supabase env vars are not set.

export type Row = Record<string, any>
export type DemoDb = Record<string, Row[]>

export const DEMO_USER = {
  id: "demo-user-1",
  email: "demo@ethiotech.et",
  password: "demo1234",
  full_name: "Hana Bekele",
  company_name: "Addis Pay",
}

const STARTUP_ID = "demo-startup-1"

function monthStart(offset: number): string {
  const d = new Date()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() - offset)
  return d.toISOString().slice(0, 10)
}

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86400000).toISOString()
}

const EXPENSES: [string, number, string, number][] = [
  ["engineering", 145000, "Engineering salaries", 5],
  ["marketing", 52000, "Telegram and radio campaign", 9],
  ["operations", 38000, "Office rent, Bole", 12],
  ["infrastructure", 21000, "Cloud hosting", 15],
  ["sales", 27000, "Merchant onboarding agents", 18],
  ["engineering", 18000, "Contract QA", 24],
  ["operations", 9500, "Internet and utilities", 28],
]

export function createSeed(): DemoDb {
  const now = new Date().toISOString()
  const metrics: Row[] = []
  for (let i = 11; i >= 0; i--) {
    const step = 11 - i
    const revenue = Math.round(180000 * Math.pow(1.11, step))
    const expenses = Math.round(380000 + step * 25000)
    const usersTotal = Math.round(1400 * Math.pow(1.14, step))
    const burn = Math.max(expenses - revenue, 0)
    metrics.push({
      id: `demo-metric-${step + 1}`,
      startup_id: STARTUP_ID,
      metric_date: monthStart(i),
      revenue,
      expenses,
      profit: revenue - expenses,
      users_total: usersTotal,
      users_active: Math.round(usersTotal * 0.46),
      // Users grow 14% a month, so new signups must cover that plus some churn (about 5%).
      users_new: Math.round(usersTotal * 0.17),
      mrr: revenue,
      arr: revenue * 12,
      burn_rate: burn,
      runway_months: burn > 0 ? Math.round(2400000 / burn) : 36,
      created_at: now,
      updated_at: now,
    })
  }
  const latest = metrics[metrics.length - 1]

  // User segments for the last two months: integer counts that sum exactly to users_total.
  // Mixes drift a little month to month (Telegram and regional cities growing).
  const split = (total: number, weights: [string, number][]) => {
    const raw = weights.map(([label, w]) => [label, Math.floor(total * w)] as [string, number])
    raw[0][1] += total - raw.reduce((a, [, n]) => a + n, 0) // remainder to the largest bucket
    return raw
  }
  const segments: Row[] = []
  const segMonths: [Row, [string, number][], [string, number][]][] = [
    [
      metrics[metrics.length - 2],
      [["Organic / word of mouth", 0.44], ["Telegram & social", 0.24], ["Merchant referrals", 0.18], ["Paid ads", 0.09], ["Direct", 0.05]],
      [["Addis Ababa", 0.58], ["Dire Dawa", 0.12], ["Mekelle", 0.1], ["Bahir Dar", 0.08], ["Hawassa", 0.06], ["Other", 0.06]],
    ],
    [
      latest,
      [["Organic / word of mouth", 0.42], ["Telegram & social", 0.27], ["Merchant referrals", 0.18], ["Paid ads", 0.08], ["Direct", 0.05]],
      [["Addis Ababa", 0.55], ["Dire Dawa", 0.12], ["Mekelle", 0.1], ["Bahir Dar", 0.09], ["Hawassa", 0.07], ["Other", 0.07]],
    ],
  ]
  for (const [m, channels, cities] of segMonths) {
    for (const [dimension, weights] of [["channel", channels], ["city", cities]] as const) {
      for (const [label, users] of split(m.users_total, weights)) {
        segments.push({
          id: `demo-seg-${segments.length + 1}`,
          startup_id: STARTUP_ID,
          as_of: m.metric_date,
          dimension,
          label,
          users,
          created_at: now,
        })
      }
    }
  }

  return {
    profiles: [
      {
        id: DEMO_USER.id,
        email: DEMO_USER.email,
        full_name: DEMO_USER.full_name,
        company_name: DEMO_USER.company_name,
        role: "user",
        avatar_url: null,
        created_at: now,
        updated_at: now,
      },
    ],
    startups: [
      {
        id: STARTUP_ID,
        user_id: DEMO_USER.id,
        name: "Addis Pay",
        industry: "Fintech",
        stage: "seed",
        founded_date: "2023-03-15",
        location: "Addis Ababa, Ethiopia",
        description: "Mobile payments and merchant tools for small businesses in Ethiopia.",
        website: "https://example.com",
        employees_count: 24,
        created_at: now,
        updated_at: now,
      },
    ],
    metrics,
    funding_rounds: [
      {
        id: "demo-fund-1",
        startup_id: STARTUP_ID,
        round_type: "pre_seed",
        amount: 3500000,
        valuation: 28000000,
        investors: ["Habesha Angels", "Founders"],
        round_date: "2023-06-01",
        notes: "Angel round",
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-fund-2",
        startup_id: STARTUP_ID,
        round_type: "seed",
        amount: 12000000,
        valuation: 95000000,
        investors: ["Blue Nile Ventures", "Lalibela Capital", "Habesha Angels"],
        round_date: "2024-09-10",
        notes: "Led by Blue Nile Ventures",
        created_at: now,
        updated_at: now,
      },
    ],
    expenses: EXPENSES.map(([category, amount, description, ago], i) => ({
      id: `demo-exp-${i + 1}`,
      startup_id: STARTUP_ID,
      category,
      amount,
      description,
      expense_date: daysAgo(ago).slice(0, 10),
      created_at: now,
      updated_at: now,
    })),
    user_segments: segments,
    goals: [
      { id: "demo-goal-1", startup_id: STARTUP_ID, title: "Reach 1M ETB MRR", description: "Monthly recurring revenue target", target_value: 1000000, current_value: latest.mrr, metric_type: "revenue", target_date: "2027-06-30", status: "in_progress", created_at: now, updated_at: now },
      { id: "demo-goal-2", startup_id: STARTUP_ID, title: "10,000 active users", description: "Monthly active merchants and customers", target_value: 10000, current_value: latest.users_active, metric_type: "users", target_date: "2027-03-31", status: "in_progress", created_at: now, updated_at: now },
      { id: "demo-goal-3", startup_id: STARTUP_ID, title: "Hire 30 team members", description: "Grow engineering and sales", target_value: 30, current_value: 24, metric_type: "team", target_date: "2027-01-31", status: "in_progress", created_at: now, updated_at: now },
      { id: "demo-goal-4", startup_id: STARTUP_ID, title: "Close seed round", description: "Seed led by Blue Nile Ventures", target_value: 12000000, current_value: 12000000, metric_type: "funding", target_date: "2024-09-30", status: "completed", created_at: now, updated_at: now },
    ],
    alerts: [
      {
        id: "demo-alert-1",
        startup_id: STARTUP_ID,
        alert_type: "burn_rate",
        severity: "warning",
        message: `Monthly burn (${latest.burn_rate.toLocaleString("en-US")} ETB) is above your 80,000 ETB threshold.`,
        metric_value: latest.burn_rate,
        threshold_value: 80000,
        is_read: false,
        created_at: daysAgo(1),
      },
      {
        id: "demo-alert-2",
        startup_id: STARTUP_ID,
        alert_type: "user_growth",
        severity: "info",
        message: "Active users grew 14% month over month.",
        metric_value: 14,
        threshold_value: 10,
        is_read: false,
        created_at: daysAgo(3),
      },
      {
        id: "demo-alert-3",
        startup_id: STARTUP_ID,
        alert_type: "runway",
        severity: "info",
        message: `Runway is ${latest.runway_months} months at the current burn.`,
        metric_value: latest.runway_months,
        threshold_value: 12,
        is_read: true,
        created_at: daysAgo(10),
      },
    ],
    settings: [
      {
        id: "demo-settings-1",
        startup_id: STARTUP_ID,
        currency: "ETB",
        fiscal_year_start: 7,
        alert_thresholds: { burn_rate: 80000, runway_months: 6 },
        custom_kpis: [],
        created_at: now,
        updated_at: now,
      },
    ],
  }
}

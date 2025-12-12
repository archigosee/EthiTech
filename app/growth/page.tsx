import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { Card } from "@/components/ui/card"
import { Users, UserPlus, UserCheck, Globe } from "lucide-react"

const acquisitionChannels = [
  { channel: "Organic Search", users: 8500, percentage: 48.5 },
  { channel: "Social Media", users: 4200, percentage: 24.0 },
  { channel: "Referrals", users: 2800, percentage: 16.0 },
  { channel: "Paid Ads", users: 1400, percentage: 8.0 },
  { channel: "Direct", users: 600, percentage: 3.5 },
]

const geographicData = [
  { city: "Addis Ababa", users: 9800, percentage: 56 },
  { city: "Dire Dawa", users: 2100, percentage: 12 },
  { city: "Mekelle", users: 1750, percentage: 10 },
  { city: "Bahir Dar", users: 1400, percentage: 8 },
  { city: "Hawassa", users: 1225, percentage: 7 },
  { city: "Other", users: 1225, percentage: 7 },
]

export default function GrowthPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">User & Growth Metrics</h1>
          <p className="mt-2 text-muted-foreground">Track user acquisition, retention, and geographic distribution</p>
        </div>

        {/* Growth KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Daily Active Users" value="8,420" change={15.2} changeLabel="vs yesterday" icon={Users} />
          <StatCard title="New Users (30d)" value="4,250" change={28.5} changeLabel="vs last period" icon={UserPlus} />
          <StatCard title="Retention Rate" value="68%" change={5.3} changeLabel="vs last month" icon={UserCheck} />
          <StatCard title="Churn Rate" value="3.2%" change={-12.5} changeLabel="vs last month" icon={Globe} />
        </div>

        {/* Acquisition Channels & Geographic Distribution */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Acquisition Channels */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Acquisition Channels</h3>
              <p className="text-sm text-muted-foreground">Where your users come from</p>
            </div>
            <div className="space-y-4">
              {acquisitionChannels.map((channel, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-card-foreground">{channel.channel}</span>
                    <span className="text-sm text-muted-foreground">
                      {channel.users.toLocaleString()} ({channel.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full bg-primary" style={{ width: `${channel.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Geographic Distribution */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Geographic Distribution</h3>
              <p className="text-sm text-muted-foreground">Users across Ethiopia</p>
            </div>
            <div className="space-y-3">
              {geographicData.map((location, index) => (
                <div key={index} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">{location.city}</p>
                      <p className="text-sm text-muted-foreground">{location.percentage}% of total</p>
                    </div>
                  </div>
                  <p className="font-semibold text-card-foreground">{location.users.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* User Activity Timeline */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-card-foreground">Weekly Activity Metrics</h3>
            <p className="text-sm text-muted-foreground">Last 4 weeks comparison</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Week</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">DAU</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">WAU</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">MAU</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Engagement</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-3 text-sm font-medium text-card-foreground">Week 1</td>
                  <td className="py-3 text-right text-sm text-card-foreground">7,200</td>
                  <td className="py-3 text-right text-sm text-card-foreground">12,500</td>
                  <td className="py-3 text-right text-sm text-card-foreground">16,200</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">58%</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 text-sm font-medium text-card-foreground">Week 2</td>
                  <td className="py-3 text-right text-sm text-card-foreground">7,850</td>
                  <td className="py-3 text-right text-sm text-card-foreground">13,200</td>
                  <td className="py-3 text-right text-sm text-card-foreground">16,800</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">62%</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 text-sm font-medium text-card-foreground">Week 3</td>
                  <td className="py-3 text-right text-sm text-card-foreground">8,100</td>
                  <td className="py-3 text-right text-sm text-card-foreground">13,800</td>
                  <td className="py-3 text-right text-sm text-card-foreground">17,200</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">65%</td>
                </tr>
                <tr>
                  <td className="py-3 text-sm font-medium text-card-foreground">Week 4</td>
                  <td className="py-3 text-right text-sm text-card-foreground">8,420</td>
                  <td className="py-3 text-right text-sm text-card-foreground">14,250</td>
                  <td className="py-3 text-right text-sm text-card-foreground">17,500</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">68%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}

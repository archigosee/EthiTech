import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { Card } from "@/components/ui/card"
import { Package, MessageSquare, UsersIcon, Activity } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const supportTickets = [
  { id: "#2451", subject: "Login issue", status: "open", priority: "high", time: "2h ago" },
  { id: "#2450", subject: "Feature request", status: "in-progress", priority: "medium", time: "4h ago" },
  { id: "#2449", subject: "Payment failed", status: "open", priority: "high", time: "6h ago" },
  { id: "#2448", subject: "Account verification", status: "resolved", priority: "low", time: "1d ago" },
  { id: "#2447", subject: "API integration help", status: "in-progress", priority: "medium", time: "1d ago" },
]

const teamProductivity = [
  { team: "Engineering", tasks: 45, completed: 38, productivity: 84 },
  { team: "Product", tasks: 32, completed: 28, productivity: 88 },
  { team: "Sales", tasks: 56, completed: 51, productivity: 91 },
  { team: "Marketing", tasks: 28, completed: 22, productivity: 79 },
]

export default function OperationsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">Operations Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Monitor product performance, support tickets, and team productivity
          </p>
        </div>

        {/* Operations KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Active Features" value="28" change={12.5} changeLabel="new this quarter" icon={Package} />
          <StatCard title="Open Tickets" value="142" change={-8.3} changeLabel="vs last week" icon={MessageSquare} />
          <StatCard title="Team Members" value="45" change={15.4} changeLabel="vs last quarter" icon={UsersIcon} />
          <StatCard title="System Uptime" value="99.8%" change={0.2} changeLabel="this month" icon={Activity} />
        </div>

        {/* Support Tickets & Team Productivity */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Support Tickets */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Recent Support Tickets</h3>
              <p className="text-sm text-muted-foreground">Latest customer support requests</p>
            </div>
            <div className="space-y-3">
              {supportTickets.map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono text-muted-foreground">{ticket.id}</span>
                      <Badge
                        variant={
                          ticket.status === "open"
                            ? "destructive"
                            : ticket.status === "in-progress"
                              ? "default"
                              : "secondary"
                        }
                        className="text-xs"
                      >
                        {ticket.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm font-medium text-card-foreground">{ticket.subject}</p>
                    <p className="text-xs text-muted-foreground">{ticket.time}</p>
                  </div>
                  <Badge variant={ticket.priority === "high" ? "destructive" : "outline"} className="ml-2">
                    {ticket.priority}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Team Productivity */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Team Productivity</h3>
              <p className="text-sm text-muted-foreground">Task completion by department</p>
            </div>
            <div className="space-y-4">
              {teamProductivity.map((team) => (
                <div key={team.team} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-card-foreground">{team.team}</span>
                    <span className="text-sm text-muted-foreground">
                      {team.completed}/{team.tasks} tasks • {team.productivity}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full bg-chart-2" style={{ width: `${team.productivity}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Product Performance */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-card-foreground">Product Performance</h3>
            <p className="text-sm text-muted-foreground">Key product metrics and feature usage</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Feature</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Active Users</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Usage Rate</th>
                  <th className="pb-3 text-right text-sm font-medium text-muted-foreground">Satisfaction</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-3 text-sm font-medium text-card-foreground">Dashboard</td>
                  <td className="py-3 text-right text-sm text-card-foreground">15,240</td>
                  <td className="py-3 text-right text-sm text-card-foreground">87%</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">4.8/5</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 text-sm font-medium text-card-foreground">Reports</td>
                  <td className="py-3 text-right text-sm text-card-foreground">12,580</td>
                  <td className="py-3 text-right text-sm text-card-foreground">72%</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">4.6/5</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 text-sm font-medium text-card-foreground">Analytics</td>
                  <td className="py-3 text-right text-sm text-card-foreground">9,450</td>
                  <td className="py-3 text-right text-sm text-card-foreground">54%</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">4.4/5</td>
                </tr>
                <tr>
                  <td className="py-3 text-sm font-medium text-card-foreground">Integrations</td>
                  <td className="py-3 text-right text-sm text-card-foreground">6,320</td>
                  <td className="py-3 text-right text-sm text-card-foreground">36%</td>
                  <td className="py-3 text-right text-sm font-semibold text-chart-2">4.7/5</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { StatCard } from "@/components/stat-card"
import { Card } from "@/components/ui/card"
import { Building2, TrendingUp, Users, MapPin, Briefcase, FileText } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { RegionalDistributionChart } from "@/components/charts/regional-distribution-chart"
import { InvestorNetworkChart } from "@/components/charts/investor-network-chart"

const ecosystemMetrics = {
  totalStartups: 247,
  activeAccelerators: 12,
  totalFunding2024: 145000000,
  averageRound: 850000,
}

const governmentPrograms = [
  {
    name: "Ethiopian Innovation Fund",
    type: "Grant",
    maxAmount: "ETB 5M",
    eligibility: "Tech startups in seed stage",
    deadline: "Mar 2025",
    link: "#",
  },
  {
    name: "Digital Ethiopia 2025",
    type: "Support Program",
    maxAmount: "Mentorship + ETB 2M",
    eligibility: "All stages",
    deadline: "Ongoing",
    link: "#",
  },
  {
    name: "AgriTech Innovation Grant",
    type: "Grant",
    maxAmount: "ETB 3M",
    eligibility: "Agriculture-focused tech",
    deadline: "Feb 2025",
    link: "#",
  },
]

const topInvestors = [
  { name: "Addis Ventures", deals: 18, totalInvested: "ETB 85M", focus: "Early Stage" },
  { name: "Ethiopian Growth Fund", deals: 12, totalInvested: "ETB 120M", focus: "Series A+" },
  { name: "Nile Venture Partners", deals: 24, totalInvested: "ETB 95M", focus: "Seed/Pre-Seed" },
  { name: "Impact Capital Ethiopia", deals: 9, totalInvested: "ETB 60M", focus: "Social Impact" },
]

const accelerators = [
  {
    name: "iceaddis",
    location: "Addis Ababa",
    stage: "Seed",
    sectors: ["All sectors"],
    cohortSize: "10-15 startups",
  },
  {
    name: "Bluemoon Accelerator",
    location: "Addis Ababa",
    stage: "Early Stage",
    sectors: ["Tech, FinTech"],
    cohortSize: "8-12 startups",
  },
  {
    name: "Gebeya Talent Accelerator",
    location: "Pan-African",
    stage: "Growth",
    sectors: ["EdTech, HR Tech"],
    cohortSize: "5-8 startups",
  },
]

export default async function EcosystemPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground text-balance">Ethiopian Tech Ecosystem</h1>
          <p className="mt-2 text-muted-foreground">
            Market insights, government programs, investors, and local tech community data
          </p>
        </div>

        {/* Ecosystem KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Active Startups"
            value={ecosystemMetrics.totalStartups.toLocaleString()}
            change={18.2}
            changeLabel="vs last year"
            icon={Building2}
          />
          <StatCard
            title="Accelerators"
            value={ecosystemMetrics.activeAccelerators.toString()}
            change={33.3}
            changeLabel="new this year"
            icon={Briefcase}
          />
          <StatCard
            title="2024 Funding"
            value={`ETB ${(ecosystemMetrics.totalFunding2024 / 1000000).toFixed(0)}M`}
            change={42.5}
            changeLabel="vs 2023"
            icon={TrendingUp}
          />
          <StatCard
            title="Avg Round Size"
            value={`ETB ${(ecosystemMetrics.averageRound / 1000).toFixed(0)}K`}
            change={15.8}
            changeLabel="vs last year"
            icon={Users}
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <RegionalDistributionChart />
          <InvestorNetworkChart />
        </div>

        {/* Government Programs */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-card-foreground">Government Programs & Grants</h3>
            <p className="text-sm text-muted-foreground">Available support programs for Ethiopian startups</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Program</th>
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Type</th>
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Max Amount</th>
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Eligibility</th>
                  <th className="pb-3 text-left text-sm font-medium text-muted-foreground">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {governmentPrograms.map((program, index) => (
                  <tr key={index} className="border-b border-border last:border-0 hover:bg-muted/50">
                    <td className="py-3 text-sm font-medium text-card-foreground">{program.name}</td>
                    <td className="py-3">
                      <Badge variant="secondary">{program.type}</Badge>
                    </td>
                    <td className="py-3 text-sm text-card-foreground">{program.maxAmount}</td>
                    <td className="py-3 text-sm text-muted-foreground">{program.eligibility}</td>
                    <td className="py-3 text-sm text-card-foreground">{program.deadline}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Investors & Accelerators */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top Investors */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Active Investors in Ethiopia</h3>
              <p className="text-sm text-muted-foreground">Key venture capital and investment firms</p>
            </div>
            <div className="space-y-3">
              {topInvestors.map((investor, index) => (
                <div key={index} className="rounded-lg border border-border p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-card-foreground">{investor.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">Focus: {investor.focus}</p>
                    </div>
                    <Badge variant="secondary">{investor.deals} deals</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total Invested</span>
                    <span className="font-semibold text-card-foreground">{investor.totalInvested}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Accelerators */}
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Accelerators & Incubators</h3>
              <p className="text-sm text-muted-foreground">Programs supporting Ethiopian startups</p>
            </div>
            <div className="space-y-3">
              {accelerators.map((accelerator, index) => (
                <div key={index} className="rounded-lg border border-border p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-card-foreground">{accelerator.name}</h4>
                    <Badge variant="outline">{accelerator.stage}</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {accelerator.location}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <FileText className="h-3 w-3" />
                      {accelerator.sectors.join(", ")}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {accelerator.cohortSize}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BarChart3, DollarSign, Globe, Zap, Check, ArrowRight, Target, Bell } from "lucide-react"

export default function LandingPage() {
  const features = [
    {
      icon: BarChart3,
      title: "Comprehensive Analytics",
      description: "Track revenue, expenses, user growth, and all key metrics in one unified dashboard",
    },
    {
      icon: Target,
      title: "Health Score System",
      description: "Get instant insights into your startup's health with our proprietary scoring algorithm",
    },
    {
      icon: Globe,
      title: "Ethiopia-Focused Insights",
      description: "Access local market data, investors, accelerators, and government programs",
    },
    {
      icon: Bell,
      title: "Smart Alerts",
      description: "Receive notifications when metrics exceed thresholds or require attention",
    },
    {
      icon: DollarSign,
      title: "Financial Management",
      description: "Monitor burn rate, runway, funding rounds, and expense breakdown",
    },
    {
      icon: Zap,
      title: "Growth Projections",
      description: "Forecast future performance with data-driven 6-month projections",
    },
  ]

  const pricingPlans = [
    {
      name: "Starter",
      price: "Free",
      description: "Perfect for early-stage startups just getting started",
      features: [
        "Up to 3 team members",
        "Basic analytics dashboard",
        "6 months data retention",
        "Email support",
        "Core KPI tracking",
      ],
      cta: "Start Free",
      highlighted: false,
    },
    {
      name: "Growth",
      price: "ETB 2,500",
      period: "/month",
      description: "For growing startups serious about data-driven decisions",
      features: [
        "Unlimited team members",
        "Advanced analytics & health score",
        "Unlimited data retention",
        "Priority support",
        "Custom alerts & notifications",
        "Growth projections",
        "Ecosystem insights",
        "Export & API access",
      ],
      cta: "Start 14-day Trial",
      highlighted: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      description: "For established companies with advanced needs",
      features: [
        "Everything in Growth",
        "Custom integrations",
        "Dedicated account manager",
        "SLA guarantee",
        "White-label options",
        "Advanced security",
        "Custom training",
      ],
      cta: "Contact Sales",
      highlighted: false,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              ET
            </div>
            <span className="font-semibold text-lg">EthioTech Dashboard</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Features
            </Link>
            <Link href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Pricing
            </Link>
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Sign In
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="secondary" className="mb-4">
            Built for Ethiopian Startups
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance mb-6">
            The Analytics Platform Ethiopian Startups Trust
          </h1>
          <p className="text-xl text-muted-foreground text-balance mb-8">
            Track KPIs, monitor health scores, and make data-driven decisions with the dashboard built specifically for
            the Ethiopian tech ecosystem.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                Learn More
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-chart-2" />
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-chart-2" />
              14-day free trial
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-chart-2" />
              Cancel anytime
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container py-20 bg-muted/50">
        <div className="mx-auto max-w-3xl text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need to Succeed</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Comprehensive analytics and insights tailored for Ethiopian startups
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Social Proof */}
      <section className="container py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by Ethiopian Startups</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            <div>
              <div className="text-4xl font-bold text-primary">247+</div>
              <div className="text-sm text-muted-foreground mt-2">Active Startups</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">ETB 145M+</div>
              <div className="text-sm text-muted-foreground mt-2">Tracked Funding</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">98%</div>
              <div className="text-sm text-muted-foreground mt-2">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container py-20 bg-muted/50">
        <div className="mx-auto max-w-3xl text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Choose the plan that fits your startup's stage and needs
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3 max-w-6xl mx-auto">
          {pricingPlans.map((plan, index) => (
            <Card key={index} className={plan.highlighted ? "border-primary shadow-lg scale-105" : ""}>
              <CardHeader>
                {plan.highlighted && (
                  <Badge variant="default" className="w-fit mb-2">
                    Most Popular
                  </Badge>
                )}
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-chart-2 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="block">
                  <Button className="w-full" variant={plan.highlighted ? "default" : "outline"}>
                    {plan.cta}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Startup?</h2>
            <p className="text-lg mb-8 opacity-90 text-balance max-w-2xl mx-auto">
              Join hundreds of Ethiopian startups making data-driven decisions with EthioTech Dashboard
            </p>
            <Link href="/signup">
              <Button size="lg" variant="secondary">
                Start Your Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="container py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                  ET
                </div>
                <span className="font-semibold">EthioTech</span>
              </div>
              <p className="text-sm text-muted-foreground">
                The analytics platform built for Ethiopian startups to track, analyze, and grow.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#features" className="hover:text-foreground">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#pricing" className="hover:text-foreground">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-foreground">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            © 2025 EthioTech Dashboard. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}

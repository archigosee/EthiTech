import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, AlertCircle, Info, Clock } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default async function AlertsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: startup } = await supabase.from("startups").select("*").eq("user_id", user.id).single()

  let alerts: any[] = []
  if (startup) {
    const { data } = await supabase
      .from("alerts")
      .select("*")
      .eq("startup_id", startup.id)
      .order("created_at", { ascending: false })

    alerts = data || []
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="h-5 w-5 text-destructive" />
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      default:
        return <Info className="h-5 w-5 text-primary" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "border-destructive/20 bg-destructive/5"
      case "warning":
        return "border-yellow-500/20 bg-yellow-500/5"
      default:
        return "border-primary/20 bg-primary/5"
    }
  }

  const groupedAlerts = {
    unread: alerts.filter((a) => !a.is_read),
    read: alerts.filter((a) => a.is_read),
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Alerts & Notifications</h1>
          <p className="mt-2 text-muted-foreground">Monitor important updates and threshold alerts</p>
        </div>

        {!startup ? (
          <Card className="p-6">
            <p className="text-center text-muted-foreground">Please set up your startup profile first.</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Unread Alerts */}
            {groupedAlerts.unread.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Badge variant="destructive">{groupedAlerts.unread.length}</Badge>
                  Unread Alerts
                </h2>
                <div className="space-y-3">
                  {groupedAlerts.unread.map((alert) => (
                    <Card key={alert.id} className={`p-4 border-l-4 ${getSeverityColor(alert.severity)}`}>
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(alert.severity)}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <Badge
                                variant={
                                  alert.severity === "critical"
                                    ? "destructive"
                                    : alert.severity === "warning"
                                      ? "default"
                                      : "secondary"
                                }
                              >
                                {alert.severity}
                              </Badge>
                              <Badge variant="outline" className="ml-2">
                                {alert.alert_type.replace(/_/g, " ")}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                            </div>
                          </div>
                          <p className="text-sm text-card-foreground">{alert.message}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Read Alerts */}
            {groupedAlerts.read.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3 text-muted-foreground">Previous Alerts</h2>
                <div className="space-y-3">
                  {groupedAlerts.read.map((alert) => (
                    <Card key={alert.id} className={`p-4 border-l-4 opacity-60 ${getSeverityColor(alert.severity)}`}>
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(alert.severity)}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <Badge variant="outline" className="opacity-60">
                                {alert.alert_type.replace(/_/g, " ")}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{alert.message}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {alerts.length === 0 && (
              <Card className="p-8 text-center">
                <Info className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Alerts</h3>
                <p className="text-sm text-muted-foreground">
                  You don't have any alerts yet. Alerts will appear here when metrics exceed your configured thresholds.
                </p>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

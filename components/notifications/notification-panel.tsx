"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Bell, Check, X, AlertTriangle, Info, AlertCircle } from "lucide-react"
import { getAlertsByStartup, markAlertAsRead, markAllAlertsAsRead } from "@/lib/actions/alert-actions"
import { formatDistanceToNow } from "date-fns"

interface NotificationPanelProps {
  startupId: string
}

export function NotificationPanel({ startupId }: NotificationPanelProps) {
  const [alerts, setAlerts] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const loadAlerts = async () => {
    const result = await getAlertsByStartup(startupId)
    if (result.data) {
      setAlerts(result.data)
      setUnreadCount(result.data.filter((a: any) => !a.is_read).length)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (startupId) {
      loadAlerts()
    }
  }, [startupId])

  const handleMarkAsRead = async (alertId: string) => {
    await markAlertAsRead(alertId)
    loadAlerts()
  }

  const handleMarkAllAsRead = async () => {
    await markAllAlertsAsRead(startupId)
    loadAlerts()
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-destructive" />
      case "warning":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      default:
        return <Info className="h-4 w-4 text-primary" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-destructive/10 border-destructive/20"
      case "warning":
        return "bg-yellow-500/10 border-yellow-500/20"
      default:
        return "bg-primary/10 border-primary/20"
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 py-2">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-auto p-1 text-xs" onClick={handleMarkAllAsRead}>
              <Check className="h-3 w-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[400px]">
          {loading ? (
            <div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>
          ) : alerts.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">No notifications</div>
          ) : (
            <div className="space-y-1">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 border-l-2 ${getSeverityColor(alert.severity)} ${!alert.is_read ? "bg-muted/50" : ""}`}
                >
                  <div className="flex items-start gap-2">
                    {getSeverityIcon(alert.severity)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">{alert.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    {!alert.is_read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 flex-shrink-0"
                        onClick={() => handleMarkAsRead(alert.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

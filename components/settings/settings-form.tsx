"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateSettings } from "@/lib/actions/settings-actions"

interface SettingsFormProps {
  startupId: string
  settings: any
}

const currencies = [
  { code: "ETB", name: "Ethiopian Birr (ETB)" },
  { code: "USD", name: "US Dollar (USD)" },
  { code: "EUR", name: "Euro (EUR)" },
]

const months = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
]

export function SettingsForm({ startupId, settings }: SettingsFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    currency: settings?.currency || "ETB",
    fiscal_year_start: settings?.fiscal_year_start || 1,
    burn_rate_threshold: settings?.alert_thresholds?.burn_rate_threshold || 50000,
    runway_threshold: settings?.alert_thresholds?.runway_threshold || 6,
    revenue_drop_threshold: settings?.alert_thresholds?.revenue_drop_threshold || 20,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const result = await updateSettings(startupId, {
        currency: formData.currency,
        fiscal_year_start: formData.fiscal_year_start,
        alert_thresholds: {
          burn_rate_threshold: formData.burn_rate_threshold,
          runway_threshold: formData.runway_threshold,
          revenue_drop_threshold: formData.revenue_drop_threshold,
        },
      })

      if (result.error) {
        throw new Error(result.error)
      }

      router.refresh()
    } catch (err: any) {
      setError(err.message || "Failed to save settings")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-sm font-semibold">General Settings</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((curr) => (
                  <SelectItem key={curr.code} value={curr.code}>
                    {curr.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fiscal_year_start">Fiscal Year Start</Label>
            <Select
              value={formData.fiscal_year_start.toString()}
              onValueChange={(value) => setFormData({ ...formData, fiscal_year_start: Number.parseInt(value) })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((month) => (
                  <SelectItem key={month.value} value={month.value.toString()}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold">Alert Thresholds</h3>
        <p className="text-sm text-muted-foreground">
          Set thresholds to receive alerts when metrics exceed these values
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="burn_rate_threshold">Burn Rate Threshold ({formData.currency}/month)</Label>
            <Input
              id="burn_rate_threshold"
              type="number"
              value={formData.burn_rate_threshold}
              onChange={(e) =>
                setFormData({ ...formData, burn_rate_threshold: Number.parseFloat(e.target.value) || 0 })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="runway_threshold">Minimum Runway (months)</Label>
            <Input
              id="runway_threshold"
              type="number"
              value={formData.runway_threshold}
              onChange={(e) => setFormData({ ...formData, runway_threshold: Number.parseFloat(e.target.value) || 0 })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="revenue_drop_threshold">Revenue Drop Alert (%)</Label>
            <Input
              id="revenue_drop_threshold"
              type="number"
              value={formData.revenue_drop_threshold}
              onChange={(e) =>
                setFormData({ ...formData, revenue_drop_threshold: Number.parseFloat(e.target.value) || 0 })
              }
            />
          </div>
        </div>
      </div>

      {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}

      <Button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Save Settings"}
      </Button>
    </form>
  )
}

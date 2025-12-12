"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createStartup, updateStartup } from "@/lib/actions/startup-actions"

interface StartupProfileFormProps {
  startup: any
  userId: string
}

const industries = [
  "FinTech",
  "E-Commerce",
  "AgriTech",
  "HealthTech",
  "EdTech",
  "LogisticsTech",
  "CleanTech",
  "SaaS",
  "Other",
]

const stages = ["Idea", "Pre-Seed", "Seed", "Series A", "Series B", "Series C+", "Growth"]

export function StartupProfileForm({ startup, userId }: StartupProfileFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: startup?.name || "",
    industry: startup?.industry || "",
    stage: startup?.stage || "",
    founded_date: startup?.founded_date || "",
    location: startup?.location || "",
    description: startup?.description || "",
    website: startup?.website || "",
    employees_count: startup?.employees_count || 1,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const result = startup
        ? await updateStartup(startup.id, formData)
        : await createStartup({ ...formData, user_id: userId })

      if (result.error) {
        throw new Error(result.error)
      }

      router.refresh()
    } catch (err: any) {
      setError(err.message || "Failed to save startup profile")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Company Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="industry">Industry *</Label>
          <Select value={formData.industry} onValueChange={(value) => setFormData({ ...formData, industry: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select industry" />
            </SelectTrigger>
            <SelectContent>
              {industries.map((ind) => (
                <SelectItem key={ind} value={ind}>
                  {ind}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="stage">Stage *</Label>
          <Select value={formData.stage} onValueChange={(value) => setFormData({ ...formData, stage: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select stage" />
            </SelectTrigger>
            <SelectContent>
              {stages.map((stg) => (
                <SelectItem key={stg} value={stg}>
                  {stg}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="founded_date">Founded Date</Label>
          <Input
            id="founded_date"
            type="date"
            value={formData.founded_date}
            onChange={(e) => setFormData({ ...formData, founded_date: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location *</Label>
          <Input
            id="location"
            placeholder="e.g., Addis Ababa, Ethiopia"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="employees_count">Number of Employees</Label>
          <Input
            id="employees_count"
            type="number"
            min="1"
            value={formData.employees_count}
            onChange={(e) => setFormData({ ...formData, employees_count: Number.parseInt(e.target.value) || 1 })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="website">Website</Label>
        <Input
          id="website"
          type="url"
          placeholder="https://yourcompany.com"
          value={formData.website}
          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Tell us about your startup..."
          rows={4}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
      </div>

      {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}

      <Button type="submit" disabled={loading}>
        {loading ? "Saving..." : startup ? "Update Profile" : "Create Profile"}
      </Button>
    </form>
  )
}

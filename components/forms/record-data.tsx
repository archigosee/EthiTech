"use client"

import type React from "react"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addMetrics } from "@/lib/actions/metrics-actions"
import { addExpense } from "@/lib/actions/expense-actions"
import { addFundingRound } from "@/lib/actions/funding-actions"

const EXPENSE_CATEGORIES = ["engineering", "marketing", "operations", "infrastructure", "sales", "other"]
const ROUND_TYPES = ["pre_seed", "seed", "series_a", "series_b", "grant", "debt"]

const label = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase())
const today = () => new Date().toISOString().slice(0, 10)
const thisMonth = () => today().slice(0, 7)
const num = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").trim()
  return v === "" ? undefined : Number(v)
}

type Status = { kind: "ok" | "error"; text: string } | null

function Field({ id, text, children }: { id: string; text: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{text}</Label>
      {children}
    </div>
  )
}

export function RecordData({ startupId, defaultTab = "metrics" }: { startupId: string; defaultTab?: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [status, setStatus] = useState<Status>(null)
  const [category, setCategory] = useState("engineering")
  const [roundType, setRoundType] = useState("seed")

  const submit = (e: React.FormEvent<HTMLFormElement>, run: (fd: FormData) => Promise<{ error?: string } | { data: unknown }>, ok: string) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    setStatus(null)
    startTransition(async () => {
      const res = await run(fd)
      if ("error" in res && res.error) {
        setStatus({ kind: "error", text: res.error })
        return
      }
      form.reset()
      setStatus({ kind: "ok", text: ok })
      router.refresh()
    })
  }

  const onMetrics = (e: React.FormEvent<HTMLFormElement>) =>
    submit(
      e,
      (fd) => {
        const revenue = num(fd, "revenue") ?? 0
        const expenses = num(fd, "expenses") ?? 0
        const cash = num(fd, "cash")
        const burn = Math.max(expenses - revenue, 0)
        return addMetrics({
          startup_id: startupId,
          metric_date: `${String(fd.get("month"))}-01`,
          revenue,
          expenses,
          profit: revenue - expenses,
          mrr: revenue,
          arr: revenue * 12,
          burn_rate: burn,
          runway_months: cash != null ? (burn > 0 ? Math.round(cash / burn) : 36) : undefined,
          users_total: num(fd, "users_total"),
          users_active: num(fd, "users_active"),
          users_new: num(fd, "users_new"),
        })
      },
      "Monthly metrics saved. Dashboard and charts are updated.",
    )

  const onExpense = (e: React.FormEvent<HTMLFormElement>) =>
    submit(
      e,
      (fd) =>
        addExpense({
          startup_id: startupId,
          category,
          amount: num(fd, "amount") ?? 0,
          description: String(fd.get("description") ?? "") || undefined,
          expense_date: String(fd.get("expense_date")),
        }),
      "Expense added.",
    )

  const onFunding = (e: React.FormEvent<HTMLFormElement>) =>
    submit(
      e,
      (fd) =>
        addFundingRound({
          startup_id: startupId,
          round_type: roundType,
          amount: num(fd, "amount") ?? 0,
          valuation: num(fd, "valuation"),
          investors: String(fd.get("investors") ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          round_date: String(fd.get("round_date")),
          notes: String(fd.get("notes") ?? "") || undefined,
        }),
      "Funding round added.",
    )

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">Record data</h3>
        <p className="text-sm text-muted-foreground">Add this month&apos;s numbers, an expense or a funding round (amounts in ETB)</p>
      </div>
      <Tabs defaultValue={defaultTab} onValueChange={() => setStatus(null)}>
        <TabsList>
          <TabsTrigger value="metrics">Monthly metrics</TabsTrigger>
          <TabsTrigger value="expense">Expense</TabsTrigger>
          <TabsTrigger value="funding">Funding round</TabsTrigger>
        </TabsList>

        <TabsContent value="metrics" className="mt-4">
          <form onSubmit={onMetrics} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field id="month" text="Month">
              <Input id="month" name="month" type="month" defaultValue={thisMonth()} required />
            </Field>
            <Field id="revenue" text="Revenue">
              <Input id="revenue" name="revenue" type="number" min="0" placeholder="e.g. 600000" required />
            </Field>
            <Field id="expenses" text="Expenses">
              <Input id="expenses" name="expenses" type="number" min="0" placeholder="e.g. 650000" required />
            </Field>
            <Field id="cash" text="Cash in bank (for runway)">
              <Input id="cash" name="cash" type="number" min="0" placeholder="optional" />
            </Field>
            <Field id="users_total" text="Total users">
              <Input id="users_total" name="users_total" type="number" min="0" />
            </Field>
            <Field id="users_active" text="Active users">
              <Input id="users_active" name="users_active" type="number" min="0" />
            </Field>
            <Field id="users_new" text="New users">
              <Input id="users_new" name="users_new" type="number" min="0" />
            </Field>
            <div className="flex items-end">
              <Button type="submit" disabled={pending} className="w-full">
                {pending ? "Saving..." : "Save month"}
              </Button>
            </div>
          </form>
          <p className="mt-2 text-xs text-muted-foreground">Saving a month that already exists updates it. Burn, profit, MRR and ARR are calculated.</p>
        </TabsContent>

        <TabsContent value="expense" className="mt-4">
          <form onSubmit={onExpense} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field id="category" text="Category">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {label(c)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field id="exp-amount" text="Amount">
              <Input id="exp-amount" name="amount" type="number" min="1" required />
            </Field>
            <Field id="expense_date" text="Date">
              <Input id="expense_date" name="expense_date" type="date" defaultValue={today()} required />
            </Field>
            <Field id="description" text="Description">
              <Input id="description" name="description" placeholder="optional" />
            </Field>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <Button type="submit" disabled={pending}>
                {pending ? "Saving..." : "Add expense"}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="funding" className="mt-4">
          <form onSubmit={onFunding} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field id="round_type" text="Round">
              <Select value={roundType} onValueChange={setRoundType}>
                <SelectTrigger id="round_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROUND_TYPES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {label(r)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field id="fund-amount" text="Amount raised">
              <Input id="fund-amount" name="amount" type="number" min="1" required />
            </Field>
            <Field id="valuation" text="Valuation">
              <Input id="valuation" name="valuation" type="number" min="0" placeholder="optional" />
            </Field>
            <Field id="round_date" text="Date">
              <Input id="round_date" name="round_date" type="date" defaultValue={today()} required />
            </Field>
            <div className="sm:col-span-2">
              <Field id="investors" text="Investors (comma separated)">
                <Input id="investors" name="investors" placeholder="e.g. Blue Nile Ventures, Habesha Angels" />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="notes" text="Notes">
                <Textarea id="notes" name="notes" rows={1} placeholder="optional" />
              </Field>
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <Button type="submit" disabled={pending}>
                {pending ? "Saving..." : "Add funding round"}
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
      {status && (
        <p
          role="status"
          className={`mt-4 rounded-md p-3 text-sm ${
            status.kind === "ok" ? "bg-emerald-500/10 text-emerald-600" : "bg-destructive/10 text-destructive"
          }`}
        >
          {status.text}
        </p>
      )}
    </Card>
  )
}

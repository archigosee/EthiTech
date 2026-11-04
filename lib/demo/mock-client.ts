// Minimal in-memory stand-in for the Supabase client, used in demo mode (no Supabase env vars).
// Implements only the API subset this app uses. Data is seeded and lives in server memory,
// so writes last only while the server instance stays warm.

import { createSeed, DEMO_USER, type DemoDb, type Row } from "./seed"

export const DEMO_COOKIE = "ethiotech-demo-user"

export interface DemoUser {
  id: string
  email: string
  user_metadata: { full_name?: string; company_name?: string }
}

export function isDemoMode(): boolean {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
}

export function parseDemoUser(raw: string | undefined): DemoUser | null {
  if (!raw) return null
  try {
    const u = JSON.parse(decodeURIComponent(raw))
    return u && typeof u.id === "string" ? (u as DemoUser) : null
  } catch {
    return null
  }
}

export function demoUserFromSeed(): DemoUser {
  return {
    id: DEMO_USER.id,
    email: DEMO_USER.email,
    user_metadata: { full_name: DEMO_USER.full_name, company_name: DEMO_USER.company_name },
  }
}

function getDb(): DemoDb {
  const g = globalThis as unknown as { __ethioDemoDb?: DemoDb }
  if (!g.__ethioDemoDb) g.__ethioDemoDb = createSeed()
  return g.__ethioDemoDb
}

const CONFLICT_KEYS: Record<string, string[]> = {
  metrics: ["startup_id", "metric_date"],
  settings: ["startup_id"],
}

type Result = { data: any; error: { message: string; code?: string } | null }

class DemoQuery implements PromiseLike<Result> {
  private op: "select" | "insert" | "update" | "upsert" | "delete" = "select"
  private filters: [string, unknown][] = []
  private orderBy: { col: string; asc: boolean } | null = null
  private max: number | null = null
  private payload: Row | Row[] | null = null
  private mode: "many" | "single" | "maybe" = "many"

  constructor(private table: string) {}

  select(_cols?: string) {
    return this
  }
  eq(col: string, val: unknown) {
    this.filters.push([col, val])
    return this
  }
  order(col: string, opts: { ascending?: boolean } = {}) {
    this.orderBy = { col, asc: opts.ascending !== false }
    return this
  }
  limit(n: number) {
    this.max = n
    return this
  }
  single() {
    this.mode = "single"
    return this
  }
  maybeSingle() {
    this.mode = "maybe"
    return this
  }
  insert(p: Row | Row[]) {
    this.op = "insert"
    this.payload = p
    return this
  }
  upsert(p: Row | Row[], _opts?: unknown) {
    this.op = "upsert"
    this.payload = p
    return this
  }
  update(p: Row) {
    this.op = "update"
    this.payload = p
    return this
  }
  delete() {
    this.op = "delete"
    return this
  }

  then<A = Result, B = never>(
    onOk?: ((v: Result) => A | PromiseLike<A>) | null,
    onErr?: ((e: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return Promise.resolve()
      .then(() => this.run())
      .then(onOk, onErr)
  }

  private matches(r: Row) {
    return this.filters.every(([c, v]) => r[c] === v)
  }

  private shape(rows: Row[]): Result {
    const copy = rows.map((r) => ({ ...r }))
    if (this.mode === "many") return { data: copy, error: null }
    if (copy.length === 1) return { data: copy[0], error: null }
    if (copy.length === 0 && this.mode === "maybe") return { data: null, error: null }
    return {
      data: null,
      error: { code: "PGRST116", message: `JSON object requested, ${copy.length} rows returned` },
    }
  }

  private run(): Result {
    const db = getDb()
    const rows = (db[this.table] ??= [])
    const now = new Date().toISOString()

    if (this.op === "select") {
      let out = rows.filter((r) => this.matches(r))
      if (this.orderBy) {
        const { col, asc } = this.orderBy
        out = [...out].sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0) * (asc ? 1 : -1))
      }
      if (this.max != null) out = out.slice(0, this.max)
      return this.shape(out)
    }

    if (this.op === "insert" || this.op === "upsert") {
      const items = Array.isArray(this.payload) ? this.payload : [this.payload ?? {}]
      const keys = CONFLICT_KEYS[this.table]
      const written: Row[] = []
      for (const raw of items) {
        // Like Supabase/JSON: keys with undefined values are not written.
        const item = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined))
        const existing =
          this.op === "upsert"
            ? rows.find((r) => (item.id ? r.id === item.id : keys ? keys.every((k) => r[k] === item[k]) : false))
            : undefined
        if (existing) {
          Object.assign(existing, item, { updated_at: now })
          written.push(existing)
        } else {
          const row: Row = {
            id: globalThis.crypto.randomUUID(),
            created_at: now,
            updated_at: now,
            ...(this.table === "alerts" ? { is_read: false } : {}),
            ...item,
          }
          rows.push(row)
          written.push(row)
        }
      }
      return this.shape(written)
    }

    if (this.op === "update") {
      const hit = rows.filter((r) => this.matches(r))
      const patch = Object.fromEntries(Object.entries(this.payload ?? {}).filter(([, v]) => v !== undefined))
      hit.forEach((r) => Object.assign(r, patch, { updated_at: now }))
      return this.shape(hit)
    }

    // delete
    const removed = rows.filter((r) => this.matches(r))
    db[this.table] = rows.filter((r) => !this.matches(r))
    return this.shape(removed)
  }
}

// Server-side mock: the signed-in user comes from the demo cookie.
export function createDemoServerClient(cookieValue: string | undefined) {
  const user = parseDemoUser(cookieValue)
  return {
    auth: {
      async getUser() {
        return { data: { user }, error: user ? null : { message: "Not signed in" } }
      },
    },
    from(table: string) {
      return new DemoQuery(table)
    },
  }
}

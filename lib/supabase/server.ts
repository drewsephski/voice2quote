import "server-only"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

import { getSupabasePublicKey, getSupabaseUrl } from "./config"
import type { Database } from "./database.types"

// Server Components read the session. Route Handlers and Server Actions can
// persist changes by passing "read-write"; session refresh belongs in the auth proxy.
export async function createClient(
  cookieAccess: "read-only" | "read-write" = "read-only"
) {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    getSupabaseUrl(),
    getSupabasePublicKey(),
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          if (cookieAccess === "read-only") return
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        },
      },
    }
  )
}

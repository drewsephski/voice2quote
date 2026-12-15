import { createBrowserClient } from "@supabase/ssr"

import { getSupabasePublicKey, getSupabaseUrl } from "./config"
import type { Database } from "./database.types"

export function createClient() {
  return createBrowserClient<Database>(getSupabaseUrl(), getSupabasePublicKey())
}

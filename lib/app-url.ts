export function appUrl(path: string) {
  const origin = process.env.NEXT_PUBLIC_APP_URL
  if (!origin) throw new Error("Missing NEXT_PUBLIC_APP_URL")
  return new URL(path, origin).href
}

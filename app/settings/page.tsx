import { WorkspaceHeader } from "@/components/workspace/header"
import { Brand } from "@/components/workspace/brand"
import { Button } from "@/components/ui/button"
import { requireContractor } from "@/lib/contractor"
import { signOut } from "@/app/login/actions"
import { SettingsForm } from "./settings-form"
import { PaymentsSection } from "./payments-section"

export const metadata = { title: "Settings · Voice-to-Quote" }

export default async function Settings({ searchParams }: PageProps<"/settings">) {
  const { email, profile } = await requireContractor()
  const isSetup = !profile

  return <>
    {isSetup
      ? <header className="mx-auto max-w-2xl px-4 py-4 sm:px-8"><Brand /></header>
      : <WorkspaceHeader current="settings" />}
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-16 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-tight">{isSetup ? "Set up your business" : "Settings"}</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        {isSetup ? "Clients see these details on every estimate you send." : "Update the details clients see on your estimates."}
      </p>
      <SettingsForm isSetup={isSetup} logoUrl={profile?.logo_url ?? null} initial={{
        business_name: profile?.business_name ?? "",
        phone: profile?.phone ?? "",
        email: profile?.email ?? email,
        default_tax_rate: String(profile?.default_tax_rate ?? 0),
        default_deposit_percent: String(profile?.default_deposit_percent ?? 25),
      }} />
      {profile && <PaymentsSection
        state={profile.stripe_onboarding_complete ? "connected" : profile.stripe_account_id ? "pending" : "none"}
        notice={(await searchParams).stripe} />}
      <form action={signOut} className="mt-10 border-t pt-6">
        <p className="mb-3 text-sm text-muted-foreground">Signed in as {email}</p>
        <Button type="submit" variant="outline" className="h-11">Sign out</Button>
      </form>
    </main>
  </>
}

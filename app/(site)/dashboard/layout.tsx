import { Metadata } from "next"
import { redirect } from "next/navigation"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getAdminSession } from "@/lib/auth-server"

export const metadata: Metadata = {
  title: "CMS Dashboard — Kinghouse Property Management",
  description: "Dashboard pengelolaan properti Kinghouse.",
  robots: {
    index: false,
    follow: false,
  },
}

import { NotificationProvider } from "@/components/dashboard/notification-context"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const adminUser = await getAdminSession()

  // Defense-in-depth server-side check
  if (!adminUser) {
    redirect("/login?callbackUrl=/dashboard")
  }

  return (
    <NotificationProvider>
      <DashboardShell adminUser={adminUser}>{children}</DashboardShell>
    </NotificationProvider>
  )
}

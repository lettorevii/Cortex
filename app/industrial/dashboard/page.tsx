"use client"

import { DashboardShell } from "@/components/dashboard-shell"
import initialData from "./data.json"

export default function Page() {
  return <DashboardShell data={initialData} />
}

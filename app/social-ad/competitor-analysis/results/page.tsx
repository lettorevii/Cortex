"use client"

import { CompetitorAnalysisDashboard } from "@/components/social-ad/competitor-analysis-dashboard"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { useSearchParams } from "next/navigation"

export default function CompetitorAnalysisResultsPage() {
  const searchParams = useSearchParams()
  const analysisId = searchParams.get("id")

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                {analysisId ? (
                  <CompetitorAnalysisDashboard analysisId={parseInt(analysisId)} />
                ) : (
                  <div className="text-center">
                    <p className="text-destructive">Geçersiz analiz ID</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

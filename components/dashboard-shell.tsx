"use client"

import { useState, useEffect } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { DataTable, schema } from "@/components/data-table"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { LoadingScreen } from "@/components/loading-screen"
import { z } from "zod"

type DataRow = z.infer<typeof schema>

// Türkiye saatine göre tarih formatla
function formatToTurkeyTime(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }

  const formatter = new Intl.DateTimeFormat('tr-TR', options)
  const parts = formatter.formatToParts(date)

  const year = parts.find(p => p.type === 'year')?.value
  const month = parts.find(p => p.type === 'month')?.value
  const day = parts.find(p => p.type === 'day')?.value
  const hour = parts.find(p => p.type === 'hour')?.value
  const minute = parts.find(p => p.type === 'minute')?.value
  const second = parts.find(p => p.type === 'second')?.value

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

export function DashboardShell({ data: initialData }: { data: DataRow[] }) {
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState(() => {
    const now = new Date()
    return initialData.slice(0, 10).map((item, index) => {
      const itemTime = new Date(now.getTime() - (10 - index) * 5000)
      return {
        ...item,
        timestamp: formatToTurkeyTime(itemTime)
      }
    })
  })
  const [currentIndex, setCurrentIndex] = useState(10)

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prevData) => {
        const nextIndex = currentIndex >= initialData.length ? 0 : currentIndex
        const now = new Date()
        const newEntry: DataRow = {
          ...initialData[nextIndex],
          id: prevData.length + 1,
          timestamp: formatToTurkeyTime(now)
        }
        const updatedData = [...prevData, newEntry].slice(-100)
        const reindexedData = updatedData.map((item, index): DataRow => ({
          ...item,
          id: index + 1
        }))
        setCurrentIndex(nextIndex + 1)
        return reindexedData
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [currentIndex, initialData])

  return (
    <>
      <LoadingScreen
        onComplete={() => setIsLoading(false)}
        minDuration={1500}
      />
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
                  <ChartAreaInteractive />
                </div>
                <DataTable data={data} />
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </>
  )
}

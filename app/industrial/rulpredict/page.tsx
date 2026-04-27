"use client"

import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, AlertCircle, CheckCircle } from "lucide-react"

const motors = [
  {
    id: "MTR-001",
    name: "Motor 1",
    status: "normal",
    health: 98.5,
    temperature: 65.2,
    vibration: 2.1,
    runtime: 12450
  },
  {
    id: "MTR-002",
    name: "Motor 2",
    status: "normal",
    health: 97.8,
    temperature: 67.5,
    vibration: 2.3,
    runtime: 11230
  },
  {
    id: "MTR-003",
    name: "Motor 3",
    status: "warning",
    health: 85.2,
    temperature: 78.3,
    vibration: 4.5,
    runtime: 15670
  },
  {
    id: "MTR-004",
    name: "Motor 4",
    status: "normal",
    health: 96.3,
    temperature: 66.8,
    vibration: 2.4,
    runtime: 10890
  },
  {
    id: "MTR-005",
    name: "Motor 5",
    status: "normal",
    health: 99.1,
    temperature: 64.5,
    vibration: 1.9,
    runtime: 9560
  },
  {
    id: "MTR-006",
    name: "Motor 6",
    status: "normal",
    health: 97.2,
    temperature: 68.1,
    vibration: 2.6,
    runtime: 13240
  }
]

export default function RulPredictPage() {
  const router = useRouter()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal":
        return "bg-green-500"
      case "warning":
        return "bg-yellow-500"
      case "critical":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "normal":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      case "critical":
        return <AlertCircle className="h-5 w-5 text-red-500" />
      default:
        return <Activity className="h-5 w-5 text-gray-500" />
    }
  }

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
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold">Ömür Tahmini</h1>
                  <p className="text-muted-foreground">
                    Motor seçin ve ömür tahmini raporu oluşturun
                  </p>
                </div>
                <Badge variant="outline" className="text-sm">
                  {motors.length} Motor
                </Badge>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {motors.map((motor) => (
                  <Card
                    key={motor.id}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => router.push(`/industrial/motor/${motor.id}`)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(motor.status)}
                          <CardTitle className="text-lg">
                            {motor.name}
                          </CardTitle>
                        </div>
                        <div
                          className={`h-3 w-3 rounded-full ${getStatusColor(motor.status)}`}
                        />
                      </div>
                      <CardDescription className="text-xs">
                        {motor.id}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Sağlık Skoru:</span>
                          <span className="font-medium text-blue-600">
                            {motor.health.toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Sıcaklık:</span>
                          <span className="font-medium">
                            {motor.temperature.toFixed(1)}°C
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Titreşim:</span>
                          <span className="font-medium">
                            {motor.vibration.toFixed(1)} mm/s
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Çalışma Saati:</span>
                          <span className="font-medium">
                            {motor.runtime.toLocaleString()} h
                          </span>
                        </div>
                        <div className="pt-2 border-t">
                          <p className="text-xs text-center text-muted-foreground">
                            Detaylar için tıklayın
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

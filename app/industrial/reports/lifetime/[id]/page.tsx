"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { IconArrowLeft } from "@tabler/icons-react"
import { Activity, Clock } from "lucide-react"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface LifetimePrediction {
  id: number
  motor_id: string
  motor_name: string
  motor_data: any
  ai_prediction: string
  predicted_lifetime_hours: number | null
  confidence_score: number | null
  created_at: string
}

export default function LifetimePredictionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const predictionId = params.id as string

  const [prediction, setPrediction] = useState<LifetimePrediction | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPrediction()
  }, [predictionId])

  const fetchPrediction = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/lifetime-prediction/${predictionId}`)
      const data = await response.json()
      setPrediction(data)
    } catch (error) {
      console.error("Ömür tahmini yüklenirken hata:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex items-center justify-center h-screen">
            <div className="text-muted-foreground">Yükleniyor...</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!prediction) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex items-center justify-center h-screen">
            <div className="text-muted-foreground">Ömür tahmini bulunamadı</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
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
              {/* Header */}
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => router.push('/industrial/reports')}
                >
                  <IconArrowLeft className="size-4" />
                </Button>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Activity className="h-6 w-6 text-blue-500" />
                    <h1 className="text-2xl font-bold">Ömür Tahmini Raporu</h1>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {prediction.motor_name} - {prediction.motor_id}
                  </p>
                </div>
              </div>

              {/* Motor Bilgileri */}
              <Card>
                <CardHeader>
                  <CardTitle>Motor Bilgileri</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Rapor Tarihi: {formatDate(prediction.created_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Motor ID</p>
                      <p className="text-lg font-medium">{prediction.motor_id}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Sağlık Skoru</p>
                      <p className="text-lg font-medium text-blue-600">
                        {prediction.motor_data.health_score?.toFixed(1)}%
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Toplam Çalışma Saati</p>
                      <p className="text-lg font-medium">
                        {prediction.motor_data.cumulative_run_hours?.toFixed(0)} saat
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Yük Yüzdesi</p>
                      <p className="text-lg font-medium">
                        {prediction.motor_data.load_pct?.toFixed(1)}%
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Sargı Sıcaklığı</p>
                      <p className="text-lg font-medium">
                        {prediction.motor_data.winding_temp_c?.toFixed(1)}°C
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Titreşim RMS</p>
                      <p className="text-lg font-medium">
                        {prediction.motor_data.vibration_rms_mm_s?.toFixed(2)} mm/s
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Ömür Tahmini Raporu */}
              <Card>
                <CardHeader>
                  <CardTitle>AI Ömür Tahmini Analizi</CardTitle>
                  <CardDescription>
                    Yapay zeka destekli detaylı ömür tahmini ve bakım önerileri
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="markdown-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {prediction.ai_prediction}
                    </ReactMarkdown>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

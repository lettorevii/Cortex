"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Clock, FileText, Activity } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Report {
  id: number
  emergency_call_id: number
  motor_id: string
  motor_name: string
  anomaly_data: any
  ai_diagnosis: string
  created_at: string
  call_created_at: string
}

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

export default function ReportsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callId = searchParams.get('call_id')

  const [reports, setReports] = useState<Report[]>([])
  const [lifetimePredictions, setLifetimePredictions] = useState<LifetimePrediction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchReports()
    fetchLifetimePredictions()
  }, [callId])

  const fetchReports = async () => {
    try {
      const url = callId
        ? `http://localhost:8000/api/reports/?call_id=${callId}`
        : "http://localhost:8000/api/reports/"

      const response = await fetch(url)
      const data = await response.json()

      if (data.success && data.data) {
        setReports(data.data)
      } else {
        console.error("Rapor verisi alınamadı:", data)
        setReports([])
      }
    } catch (error) {
      console.error("Raporlar yüklenirken hata:", error)
      setReports([])
    } finally {
      setLoading(false)
    }
  }

  const fetchLifetimePredictions = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/lifetime-prediction/")
      const data = await response.json()

      if (Array.isArray(data)) {
        setLifetimePredictions(data)
      } else {
        console.error("Ömür tahmini verisi alınamadı:", data)
        setLifetimePredictions([])
      }
    } catch (error) {
      console.error("Ömür tahminleri yüklenirken hata:", error)
      setLifetimePredictions([])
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

  const getSeverityColor = (score: number) => {
    if (score > 0.8) return "bg-red-500"
    if (score > 0.5) return "bg-orange-500"
    return "bg-yellow-500"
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
                  <h1 className="text-2xl font-bold">Raporlar</h1>
                  <p className="text-muted-foreground">
                    Arıza raporları ve ömür tahminleri
                  </p>
                </div>
              </div>

              <Tabs defaultValue="emergency" className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                  <TabsTrigger value="emergency" className="gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Arıza Raporları ({reports.length})
                  </TabsTrigger>
                  <TabsTrigger value="lifetime" className="gap-2">
                    <Activity className="h-4 w-4" />
                    Ömür Tahminleri ({lifetimePredictions.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="emergency" className="mt-6">
                  {loading ? (
                    <div className="flex items-center justify-center h-64">
                      <div className="text-muted-foreground">Raporlar yükleniyor...</div>
                    </div>
                  ) : reports.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center h-64">
                        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Henüz arıza raporu bulunmuyor</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {reports.map((report) => (
                        <Card
                          key={report.id}
                          className="cursor-pointer hover:shadow-lg transition-shadow"
                          onClick={() => router.push(`/industrial/reports/${report.id}`)}
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 text-red-500" />
                                <CardTitle className="text-lg">
                                  {report.motor_name}
                                </CardTitle>
                              </div>
                              <div
                                className={`h-3 w-3 rounded-full ${getSeverityColor(
                                  report.anomaly_data.anomaly_score || 0
                                )}`}
                              />
                            </div>
                            <CardDescription className="flex items-center gap-1 text-xs">
                              <Clock className="h-3 w-3" />
                              {formatDate(report.call_created_at)}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Motor ID:</span>
                                <span className="font-medium">{report.motor_id}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Anomali Skoru:</span>
                                <span className="font-medium text-red-600">
                                  {report.anomaly_data.anomaly_score?.toFixed(4)}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Sargı Sıcaklığı:</span>
                                <span className="font-medium">
                                  {report.anomaly_data.winding_temp_c}°C
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Titreşim:</span>
                                <span className="font-medium">
                                  {report.anomaly_data.vibration_rms_mm_s} mm/s
                                </span>
                              </div>
                              <div className="pt-2 border-t">
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {report.ai_diagnosis.replace(/[#*`_\[\]]/g, '').substring(0, 150)}...
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="lifetime" className="mt-6">
                  {loading ? (
                    <div className="flex items-center justify-center h-64">
                      <div className="text-muted-foreground">Ömür tahminleri yükleniyor...</div>
                    </div>
                  ) : lifetimePredictions.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center h-64">
                        <Activity className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Henüz ömür tahmini raporu bulunmuyor</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {lifetimePredictions.map((prediction) => (
                        <Card
                          key={prediction.id}
                          className="cursor-pointer hover:shadow-lg transition-shadow"
                          onClick={() => router.push(`/industrial/reports/lifetime/${prediction.id}`)}
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2">
                                <Activity className="h-5 w-5 text-blue-500" />
                                <CardTitle className="text-lg">
                                  {prediction.motor_name}
                                </CardTitle>
                              </div>
                            </div>
                            <CardDescription className="flex items-center gap-1 text-xs">
                              <Clock className="h-3 w-3" />
                              {formatDate(prediction.created_at)}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Motor ID:</span>
                                <span className="font-medium">{prediction.motor_id}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Sağlık Skoru:</span>
                                <span className="font-medium text-blue-600">
                                  {prediction.motor_data.health_score?.toFixed(1)}%
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Çalışma Saati:</span>
                                <span className="font-medium">
                                  {prediction.motor_data.cumulative_run_hours?.toFixed(0)} saat
                                </span>
                              </div>
                              <div className="pt-2 border-t">
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {prediction.ai_prediction.replace(/[#*`_\[\]]/g, '').substring(0, 150)}...
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

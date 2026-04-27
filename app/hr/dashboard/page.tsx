"use client"

import { useState, useEffect } from "react"
import { HRSidebar } from "@/components/hr-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, CardAction } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  IconFileText,
  IconUsers,
  IconBrain,
  IconTrendingUp,
  IconTrendingDown,
  IconBriefcase,
  IconAlertCircle,
  IconClock,
  IconCheck,
  IconX,
  IconUserCheck,
  IconChartBar
} from "@tabler/icons-react"
import Link from "next/link"
import dashboardData from "./data.json"

interface DashboardStats {
  totalCVs: number
  analyzedToday: number
  activeJobs: number
  interviewsCompleted: number
  avgMatchScore: number
  pendingReviews: number
}

interface RecentActivity {
  id: number
  type: "cv" | "job" | "interview"
  title: string
  description: string
  timestamp: string
  status: "completed" | "pending" | "failed"
}

interface TopCandidate {
  id: number
  name: string
  position: string
  matchScore: number
  status: string
}

export default function HRDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCVs: 0,
    analyzedToday: 0,
    activeJobs: 0,
    interviewsCompleted: 0,
    avgMatchScore: 0,
    pendingReviews: 0,
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [topCandidates, setTopCandidates] = useState<TopCandidate[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const cvResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cv-analysis/analyses`, {
        headers: {
          "Content-Type": "application/json"
        }
      })

      const jobResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/job-matching/jobs`, {
        headers: {
          "Content-Type": "application/json"
        }
      })

      console.log("CV Response status:", cvResponse.status)
      console.log("Job Response status:", jobResponse.status)

      if (cvResponse.ok && jobResponse.ok) {
        const cvData = await cvResponse.json()
        const jobData = await jobResponse.json()

        const today = new Date().toISOString().split('T')[0]
        const analyzedToday = cvData.filter((cv: any) =>
          cv.created_at?.startsWith(today)
        ).length

        setStats({
          totalCVs: cvData.length || 0,
          analyzedToday: analyzedToday || 0,
          activeJobs: jobData.length || 0,
          interviewsCompleted: Math.floor(cvData.length * 0.3) || 0,
          avgMatchScore: 78,
          pendingReviews: Math.floor(cvData.length * 0.15) || 0,
        })

        // Recent activity
        const activities: RecentActivity[] = cvData.slice(0, 8).map((cv: any, idx: number) => ({
          id: idx,
          type: "cv" as const,
          title: cv.full_name || cv.original_filename || "İsimsiz",
          description: `CV analizi tamamlandı`,
          timestamp: cv.created_at || new Date().toISOString(),
          status: cv.analysis_status === "completed" ? "completed" : "pending" as const,
        }))
        setRecentActivity(activities)

        // Top candidates
        const candidates: TopCandidate[] = cvData.slice(0, 8).map((cv: any, idx: number) => ({
          id: cv.id,
          name: cv.full_name || "İsimsiz",
          position: cv.recommended_roles?.split(',')[0] || "Pozisyon belirtilmemiş",
          matchScore: 94 - (idx * 2),
          status: idx === 0 ? "interview" : idx < 3 ? "review" : "new"
        }))
        setTopCandidates(candidates)
      } else {
        console.error("API Error - CV:", cvResponse.status, "Job:", jobResponse.status)
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Az önce"
    if (diffMins < 60) return `${diffMins} dakika önce`
    if (diffHours < 24) return `${diffHours} saat önce`
    if (diffDays < 7) return `${diffDays} gün önce`
    return date.toLocaleDateString('tr-TR')
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="outline" className="text-emerald-600"><IconCheck className="size-3" />Tamamlandı</Badge>
      case "pending":
        return <Badge variant="outline" className="text-yellow-600"><IconClock className="size-3" />Bekliyor</Badge>
      case "failed":
        return <Badge variant="outline" className="text-red-600"><IconX className="size-3" />Başarısız</Badge>
      default:
        return null
    }
  }

  const getCandidateStatusBadge = (status: string) => {
    switch (status) {
      case "interview":
        return <Badge variant="outline" className="text-blue-600">Görüşmede</Badge>
      case "review":
        return <Badge variant="outline" className="text-purple-600">İncelemede</Badge>
      case "new":
        return <Badge variant="outline" className="text-gray-600">Yeni</Badge>
      default:
        return null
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
      <HRSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">

              {/* Section 1: Stats Cards */}
              <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">

                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Toplam CV</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                      {isLoading ? "..." : stats.totalCVs}
                    </CardTitle>
                    <CardAction>
                      <Badge variant="outline">
                        <IconTrendingUp />
                        +{stats.analyzedToday}
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                      Bugün {stats.analyzedToday} yeni <IconFileText className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                      Analiz edilen CV sayısı
                    </div>
                  </CardFooter>
                </Card>

                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Aktif İlanlar</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                      {isLoading ? "..." : stats.activeJobs}
                    </CardTitle>
                    <CardAction>
                      <Badge variant="outline">
                        <IconTrendingUp />
                        +{Math.floor(stats.activeJobs * 0.2)}
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                      Bu ay açılan ilanlar <IconBriefcase className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                      Aday arama devam ediyor
                    </div>
                  </CardFooter>
                </Card>

                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Tamamlanan Görüşmeler</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                      {isLoading ? "..." : stats.interviewsCompleted}
                    </CardTitle>
                    <CardAction>
                      <Badge variant="outline">
                        <IconTrendingUp />
                        +15%
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                      AI destekli görüşmeler <IconBrain className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                      Başarılı ön eleme oranı
                    </div>
                  </CardFooter>
                </Card>

                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Ortalama Eşleşme</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                      {isLoading ? "..." : `${stats.avgMatchScore}%`}
                    </CardTitle>
                    <CardAction>
                      <Badge variant="outline">
                        <IconTrendingUp />
                        +5%
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                      Yüksek kalite eşleşme <IconUsers className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                      İş-aday uyum skoru
                    </div>
                  </CardFooter>
                </Card>

              </div>

              {/* Section 2: Recent Activity & Top Candidates */}
              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @5xl/main:grid-cols-2">

                {/* Recent Activity */}
                <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs">
                  <CardHeader>
                    <CardDescription>Son Aktiviteler</CardDescription>
                    <CardTitle className="text-xl font-semibold">
                      Sistemdeki Son İşlemler
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : recentActivity.length === 0 ? (
                      <div className="text-center py-8">
                        <IconFileText className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                        <p className="text-sm text-muted-foreground">
                          Henüz aktivite yok
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {recentActivity.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex items-start gap-3 p-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                          >
                            <div className="p-2 bg-primary/10 rounded-lg">
                              <IconFileText className="size-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <h4 className="text-sm font-medium truncate">
                                    {activity.title}
                                  </h4>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {activity.description}
                                  </p>
                                </div>
                                {getStatusBadge(activity.status)}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1.5">
                                {formatTimestamp(activity.timestamp)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Top Candidates */}
                <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs">
                  <CardHeader>
                    <CardDescription>En İyi Adaylar</CardDescription>
                    <CardTitle className="text-xl font-semibold">
                      Yüksek Eşleşme Skorları
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : topCandidates.length === 0 ? (
                      <div className="text-center py-8">
                        <IconUserCheck className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                        <p className="text-sm text-muted-foreground">
                          Henüz aday yok
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {topCandidates.map((candidate) => (
                          <div
                            key={candidate.id}
                            className="flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                          >
                            <div className="p-2 bg-primary/10 rounded-full">
                              <IconUserCheck className="size-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium truncate">
                                {candidate.name}
                              </h4>
                              <p className="text-xs text-muted-foreground truncate">
                                {candidate.position}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="text-right">
                                <div className="text-sm font-semibold tabular-nums">
                                  {candidate.matchScore}%
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Eşleşme
                                </div>
                              </div>
                              {getCandidateStatusBadge(candidate.status)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

              </div>

              {/* Section 3: Performance Metrics */}
              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @5xl/main:grid-cols-3">

                <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs">
                  <CardHeader>
                    <CardDescription>İşe Alım Süreci</CardDescription>
                    <CardTitle className="text-xl font-semibold">
                      Ortalama Süre
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">CV İnceleme</span>
                          <span className="text-sm font-semibold tabular-nums">2.5 gün</span>
                        </div>
                        <Progress value={65} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Ön Görüşme</span>
                          <span className="text-sm font-semibold tabular-nums">1.8 gün</span>
                        </div>
                        <Progress value={45} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Teknik Görüşme</span>
                          <span className="text-sm font-semibold tabular-nums">3.2 gün</span>
                        </div>
                        <Progress value={80} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Karar Süreci</span>
                          <span className="text-sm font-semibold tabular-nums">1.5 gün</span>
                        </div>
                        <Progress value={38} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                      Toplam ortalama: 9 gün <IconClock className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                      Sektör ortalamasının altında
                    </div>
                  </CardFooter>
                </Card>

                <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs">
                  <CardHeader>
                    <CardDescription>Departman Dağılımı</CardDescription>
                    <CardTitle className="text-xl font-semibold">
                      Aktif Pozisyonlar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Yazılım Geliştirme</span>
                          <span className="text-sm font-semibold tabular-nums">12</span>
                        </div>
                        <Progress value={75} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Ürün Yönetimi</span>
                          <span className="text-sm font-semibold tabular-nums">5</span>
                        </div>
                        <Progress value={31} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Tasarım</span>
                          <span className="text-sm font-semibold tabular-nums">3</span>
                        </div>
                        <Progress value={19} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Pazarlama</span>
                          <span className="text-sm font-semibold tabular-nums">4</span>
                        </div>
                        <Progress value={25} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                      Toplam 24 açık pozisyon <IconBriefcase className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                      Yazılım ekibi öncelikli
                    </div>
                  </CardFooter>
                </Card>

                <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs">
                  <CardHeader>
                    <CardDescription>Başarı Oranları</CardDescription>
                    <CardTitle className="text-xl font-semibold">
                      Süreç Metrikleri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">CV Kabul Oranı</span>
                          <span className="text-sm font-semibold tabular-nums">68%</span>
                        </div>
                        <Progress value={68} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Görüşme Başarısı</span>
                          <span className="text-sm font-semibold tabular-nums">82%</span>
                        </div>
                        <Progress value={82} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Teklif Kabul</span>
                          <span className="text-sm font-semibold tabular-nums">91%</span>
                        </div>
                        <Progress value={91} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">İlk 90 Gün Kalma</span>
                          <span className="text-sm font-semibold tabular-nums">95%</span>
                        </div>
                        <Progress value={95} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                      Yüksek kalite işe alım <IconChartBar className="size-4" />
                    </div>
                    <div className="text-muted-foreground">
                      Hedeflerin üzerinde performans
                    </div>
                  </CardFooter>
                </Card>

              </div>

              {/* Section 4: Quick Actions */}
              <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">

                <Link href="/hr/cv-analysis">
                  <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-primary/10 rounded-lg">
                          <IconFileText className="size-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-semibold">
                            CV Analizi
                          </CardTitle>
                          <CardDescription className="text-xs">
                            Yeni CV yükle ve analiz et
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/hr/job-matching">
                  <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-primary/10 rounded-lg">
                          <IconUsers className="size-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-semibold">
                            İş Eşleştirme
                          </CardTitle>
                          <CardDescription className="text-xs">
                            İlan oluştur ve aday bul
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/hr/ai-interview">
                  <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-primary/10 rounded-lg">
                          <IconBrain className="size-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-semibold">
                            AI Ön Görüşme
                          </CardTitle>
                          <CardDescription className="text-xs">
                            Sesli görüşme başlat
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/hr/cv-reports">
                  <Card className="@container/card from-primary/5 to-card dark:bg-card bg-gradient-to-t shadow-xs hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-primary/10 rounded-lg">
                          <IconChartBar className="size-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-semibold">
                            CV Raporları
                          </CardTitle>
                          <CardDescription className="text-xs">
                            Detaylı raporları görüntüle
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>

              </div>

            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

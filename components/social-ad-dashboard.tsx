"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  IconTrendingUp,
  IconTrendingDown,
  IconEye,
  IconClick,
  IconCurrencyDollar,
  IconUsers,
  IconHeart,
  IconTarget,
  IconChartBar,
  IconSparkles,
  IconBulb,
  IconTestPipe,
  IconAd,
  IconTargetArrow,
  IconArrowUpRight,
  IconRefresh,
  IconAlertCircle,
  IconTrophy,
  IconFlame,
  IconBolt,
  IconDatabase,
  IconFlask
} from "@tabler/icons-react"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts"
import { cn } from "@/lib/utils"
import Link from "next/link"

// Mock data
const overallMetrics = {
  totalSpend: 45600,
  totalRevenue: 182400,
  roi: 300,
  roas: 4.0,
  totalImpressions: 2450000,
  totalClicks: 156000,
  totalConversions: 8900,
  avgCtr: 6.37,
  avgConversionRate: 5.71,
  activeTests: 3,
  competitorsTracked: 8
}

const performanceData = [
  { date: "20 Nis", spend: 5200, revenue: 20800, impressions: 280000, clicks: 18000 },
  { date: "21 Nis", spend: 5800, revenue: 23200, impressions: 310000, clicks: 20000 },
  { date: "22 Nis", spend: 6200, revenue: 24800, impressions: 340000, clicks: 22000 },
  { date: "23 Nis", spend: 6800, revenue: 27200, impressions: 370000, clicks: 24000 },
  { date: "24 Nis", spend: 7100, revenue: 28400, impressions: 390000, clicks: 25000 },
  { date: "25 Nis", spend: 7400, revenue: 29600, impressions: 410000, clicks: 26000 },
  { date: "26 Nis", spend: 7100, revenue: 28400, impressions: 350000, clicks: 21000 }
]

const platformData = [
  { name: "Facebook", value: 35, spend: 15960, revenue: 63840, color: "#1877f2" },
  { name: "Instagram", value: 40, spend: 18240, revenue: 72960, color: "#e4405f" },
  { name: "LinkedIn", value: 15, spend: 6840, revenue: 27360, color: "#0a66c2" },
  { name: "YouTube", value: 10, spend: 4560, revenue: 18240, color: "#ff0000" }
]

const topPerformingAds = [
  {
    id: 1,
    name: "Yaz Koleksiyonu Video",
    platform: "Instagram",
    impressions: 125000,
    clicks: 8500,
    ctr: 6.8,
    conversions: 520,
    spend: 3200,
    revenue: 15600,
    roas: 4.88,
    status: "active"
  },
  {
    id: 2,
    name: "Teknoloji Ürün Lansmanı",
    platform: "Facebook",
    impressions: 98000,
    clicks: 6800,
    ctr: 6.94,
    conversions: 410,
    spend: 2800,
    revenue: 14350,
    roas: 5.13,
    status: "active"
  },
  {
    id: 3,
    name: "B2B Çözüm Tanıtımı",
    platform: "LinkedIn",
    impressions: 45000,
    clicks: 3400,
    ctr: 7.56,
    conversions: 180,
    spend: 2200,
    revenue: 12600,
    roas: 5.73,
    status: "active"
  }
]

const activeABTests = [
  {
    id: 1,
    name: "Başlık Testi - Yaz Kampanyası",
    winner: "Varyant B",
    improvement: 22.2,
    confidence: 92,
    status: "winning"
  },
  {
    id: 2,
    name: "Görsel Testi - Ürün Görseli",
    winner: "Henüz Belirlenmedi",
    improvement: 8.5,
    confidence: 68,
    status: "running"
  },
  {
    id: 3,
    name: "CTA Testi - Buton Metni",
    winner: "Varyant A",
    improvement: 15.8,
    confidence: 85,
    status: "winning"
  }
]

const competitorInsights = [
  {
    name: "Rakip A",
    followers: 125000,
    engagementRate: 4.8,
    growthRate: 12.5,
    trend: "up"
  },
  {
    name: "Rakip B",
    followers: 98000,
    engagementRate: 6.2,
    growthRate: 8.3,
    trend: "up"
  },
  {
    name: "Rakip C",
    followers: 156000,
    engagementRate: 3.9,
    growthRate: -2.1,
    trend: "down"
  }
]

const recentAlerts = [
  {
    type: "success",
    message: "Yaz Koleksiyonu reklamı hedef ROAS'ı %20 aştı",
    time: "2 saat önce"
  },
  {
    type: "warning",
    message: "LinkedIn kampanyası bütçesinin %85'ini tüketti",
    time: "5 saat önce"
  },
  {
    type: "info",
    message: "Rakip B yeni bir kampanya başlattı",
    time: "1 gün önce"
  }
]

export function SocialAdDashboard() {
  const [timeRange, setTimeRange] = useState("7d")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
    if (num >= 1000) return (num / 1000).toFixed(1) + "K"
    return num.toString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sosyal Medya Reklam Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Tüm kampanyalarınızın genel görünümü ve performans özeti
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <IconRefresh className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Tabs value={timeRange} onValueChange={setTimeRange}>
            <TabsList>
              <TabsTrigger value="24h">24 Saat</TabsTrigger>
              <TabsTrigger value="7d">7 Gün</TabsTrigger>
              <TabsTrigger value="30d">30 Gün</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Toplam Harcama</CardTitle>
              <IconCurrencyDollar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(overallMetrics.totalSpend)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Son 7 günde
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Toplam Gelir</CardTitle>
              <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(overallMetrics.totalRevenue)}</div>
              <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <IconArrowUpRight className="h-3 w-3" />
                <span>+{overallMetrics.roi}% ROI</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">ROAS</CardTitle>
              <IconChartBar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallMetrics.roas.toFixed(2)}x</div>
              <p className="text-xs text-muted-foreground mt-1">
                Her 1₺ için {overallMetrics.roas.toFixed(2)}₺ gelir
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Dönüşümler</CardTitle>
              <IconTarget className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(overallMetrics.totalConversions)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                %{overallMetrics.avgConversionRate.toFixed(2)} dönüşüm oranı
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Performance Chart & Platform Distribution */}
      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Performans Trendi</CardTitle>
            <CardDescription>Harcama ve gelir karşılaştırması</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fillOpacity={1} fill="url(#colorRevenue)" name="Gelir" />
                <Area type="monotone" dataKey="spend" stroke="#ef4444" fillOpacity={1} fill="url(#colorSpend)" name="Harcama" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Platform Dağılımı</CardTitle>
            <CardDescription>Harcama oranları</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={platformData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                  formatter={(value: number) => `${value}%`}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-4">
              {platformData.map((platform) => (
                <div key={platform.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: platform.color }} />
                    <span>{platform.name}</span>
                  </div>
                  <span className="font-medium">{platform.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/social-ad/competitor-analysis">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <IconTargetArrow className="h-8 w-8 text-blue-500" />
                <Badge variant="secondary">{competitorInsights.length} Rakip</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold mb-2">Rakip Analizi</h3>
              <p className="text-sm text-muted-foreground">
                Rakiplerinizi takip edin ve stratejiler geliştirin
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/social-ad/ad-analysis">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <IconAd className="h-8 w-8 text-purple-500" />
                <Badge variant="secondary">{topPerformingAds.length} Aktif</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold mb-2">Reklam Analizi</h3>
              <p className="text-sm text-muted-foreground">
                Reklam performansınızı detaylı inceleyin
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/social-ad/campaign-builder">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <IconBulb className="h-8 w-8 text-green-500" />
                <Badge variant="secondary">ROI: {overallMetrics.roi}%</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold mb-2">ROI Hesaplayıcı</h3>
              <p className="text-sm text-muted-foreground">
                Kampanya getirinizi hesaplayın ve optimize edin
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/social-ad/ad-testing">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <IconTestPipe className="h-8 w-8 text-orange-500" />
                <Badge variant="secondary">{overallMetrics.activeTests} Test</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold mb-2">Reklam Testi</h3>
              <p className="text-sm text-muted-foreground">
                A/B testleri ile reklamlarınızı optimize edin
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Top Performing Ads & Active Tests */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>En İyi Performans Gösteren Reklamlar</CardTitle>
                <CardDescription>ROAS'a göre sıralanmış</CardDescription>
              </div>
              <IconTrophy className="h-5 w-5 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPerformingAds.map((ad, index) => (
                <div key={ad.id} className="flex items-center gap-4 p-3 rounded-lg border">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{ad.name}</p>
                      <Badge variant="secondary" className="text-xs">{ad.platform}</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span>{formatNumber(ad.impressions)} görüntüleme</span>
                      <span>CTR: {ad.ctr}%</span>
                      <span>{ad.conversions} dönüşüm</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">{ad.roas.toFixed(2)}x</div>
                    <div className="text-xs text-muted-foreground">ROAS</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Aktif A/B Testleri</CardTitle>
                <CardDescription>Devam eden optimizasyonlar</CardDescription>
              </div>
              <IconFlask className="h-5 w-5 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeABTests.map((test) => (
                <div key={test.id} className="p-3 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">{test.name}</p>
                    <Badge variant={test.status === "winning" ? "default" : "secondary"}>
                      {test.status === "winning" ? "Kazanan Var" : "Devam Ediyor"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Kazanan:</span>
                      <span className="font-medium">{test.winner}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">İyileştirme:</span>
                      <span className="font-medium text-green-600">+{test.improvement}%</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Güven:</span>
                        <span>{test.confidence}%</span>
                      </div>
                      <Progress value={test.confidence} className="h-1" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Competitor Insights & Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Rakip İçgörüleri</CardTitle>
                <CardDescription>Takip edilen rakipler</CardDescription>
              </div>
              <IconUsers className="h-5 w-5 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {competitorInsights.map((competitor, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div>
                    <p className="font-medium">{competitor.name}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>{formatNumber(competitor.followers)} takipçi</span>
                      <span>Etkileşim: {competitor.engagementRate}%</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={cn(
                      "flex items-center gap-1 text-sm font-medium",
                      competitor.trend === "up" ? "text-green-600" : "text-red-600"
                    )}>
                      {competitor.trend === "up" ? (
                        <IconTrendingUp className="h-4 w-4" />
                      ) : (
                        <IconTrendingDown className="h-4 w-4" />
                      )}
                      <span>{Math.abs(competitor.growthRate)}%</span>
                    </div>
                    <div className="text-xs text-muted-foreground">Büyüme</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Son Bildirimler</CardTitle>
                <CardDescription>Önemli güncellemeler</CardDescription>
              </div>
              <IconBolt className="h-5 w-5 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAlerts.map((alert, index) => (
                <div key={index} className="flex gap-3 p-3 rounded-lg border">
                  <div className="mt-0.5">
                    {alert.type === "success" && <IconTrophy className="h-5 w-5 text-green-500" />}
                    {alert.type === "warning" && <IconAlertCircle className="h-5 w-5 text-yellow-500" />}
                    {alert.type === "info" && <IconSparkles className="h-5 w-5 text-blue-500" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <IconEye className="h-4 w-4 text-blue-500" />
              Toplam Görüntüleme
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(overallMetrics.totalImpressions)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Ortalama CTR: %{overallMetrics.avgCtr.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <IconClick className="h-4 w-4 text-purple-500" />
              Toplam Tıklama
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(overallMetrics.totalClicks)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatNumber(overallMetrics.totalImpressions)} görüntülemeden
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <IconDatabase className="h-4 w-4 text-green-500" />
              Reklam Kütüphanesi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground mt-1">
              Başarılı reklam örneği
            </p>
            <Link href="/social-ad/ad-library">
              <Button variant="link" className="p-0 h-auto mt-2 text-xs">
                Kütüphaneyi İncele →
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

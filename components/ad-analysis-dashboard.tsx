"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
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
  IconShare,
  IconChartBar,
  IconRefresh,
  IconSparkles,
  IconTarget,
  IconBulb,
  IconAlertCircle,
  IconArrowUpRight,
  IconPlayerPlay,
  IconPhoto,
  IconVideo,
  IconBrain,
  IconClock,
  IconFlame,
  IconMoodSmile,
  IconMoodSad,
  IconMoodEmpty,
  IconBolt,
  IconTrophy,
  IconAlertTriangle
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
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts"

// Mock data for demonstration
const performanceData = [
  { date: "01 Nis", impressions: 45000, clicks: 2800, conversions: 180, spend: 1200 },
  { date: "02 Nis", impressions: 52000, clicks: 3200, conversions: 210, spend: 1400 },
  { date: "03 Nis", impressions: 48000, clicks: 2900, conversions: 195, spend: 1300 },
  { date: "04 Nis", impressions: 61000, clicks: 3800, conversions: 245, spend: 1600 },
  { date: "05 Nis", impressions: 58000, clicks: 3500, conversions: 230, spend: 1500 },
  { date: "06 Nis", impressions: 67000, clicks: 4100, conversions: 280, spend: 1800 },
  { date: "07 Nis", impressions: 72000, clicks: 4500, conversions: 310, spend: 2000 }
]

const adTypeData = [
  { name: "Görsel", value: 45, color: "#3b82f6" },
  { name: "Video", value: 35, color: "#8b5cf6" },
  { name: "Carousel", value: 15, color: "#10b981" },
  { name: "Story", value: 5, color: "#f59e0b" }
]

const audienceData = [
  { segment: "18-24", engagement: 85, reach: 78, conversion: 65 },
  { segment: "25-34", engagement: 92, reach: 88, conversion: 82 },
  { segment: "35-44", engagement: 78, reach: 85, conversion: 75 },
  { segment: "45-54", engagement: 65, reach: 72, conversion: 68 },
  { segment: "55+", engagement: 52, reach: 60, conversion: 55 }
]

const topAds = [
  {
    id: 1,
    name: "Yaz Koleksiyonu 2026",
    type: "video",
    impressions: 125000,
    clicks: 8500,
    ctr: 6.8,
    conversions: 520,
    spend: 3200,
    roas: 4.2,
    status: "active"
  },
  {
    id: 2,
    name: "İndirim Kampanyası",
    type: "image",
    impressions: 98000,
    clicks: 6200,
    ctr: 6.3,
    conversions: 380,
    spend: 2400,
    roas: 3.8,
    status: "active"
  },
  {
    id: 3,
    name: "Yeni Ürün Lansmanı",
    type: "carousel",
    impressions: 87000,
    clicks: 5100,
    ctr: 5.9,
    conversions: 310,
    spend: 2100,
    roas: 3.5,
    status: "active"
  },
  {
    id: 4,
    name: "Story Serisi",
    type: "story",
    impressions: 65000,
    clicks: 3800,
    ctr: 5.8,
    conversions: 220,
    spend: 1600,
    roas: 3.2,
    status: "paused"
  }
]

const insights = [
  {
    type: "success",
    title: "Yüksek Performans",
    description: "Video reklamlarınız %35 daha yüksek etkileşim alıyor",
    impact: "high",
    action: "Video içerik üretimine odaklanın"
  },
  {
    type: "warning",
    title: "Bütçe Optimizasyonu",
    description: "Bazı reklamlar düşük ROAS ile çalışıyor",
    impact: "medium",
    action: "Düşük performanslı reklamları duraklatın"
  },
  {
    type: "info",
    title: "Hedef Kitle Fırsatı",
    description: "25-34 yaş grubu en yüksek dönüşüm oranına sahip",
    impact: "high",
    action: "Bu segmente bütçe artırımı yapın"
  },
  {
    type: "success",
    title: "CTR Artışı",
    description: "Son 7 günde tıklama oranı %12 arttı",
    impact: "medium",
    action: "Mevcut kreatif stratejiye devam edin"
  }
]

// AI Predictive Analytics Data
const predictiveData = [
  { date: "08 Nis", actual: 72000, predicted: 75000, confidence: 92 },
  { date: "09 Nis", actual: null, predicted: 78000, confidence: 89 },
  { date: "10 Nis", actual: null, predicted: 82000, confidence: 85 },
  { date: "11 Nis", actual: null, predicted: 85000, confidence: 82 },
  { date: "12 Nis", actual: null, predicted: 88000, confidence: 78 },
  { date: "13 Nis", actual: null, predicted: 91000, confidence: 75 },
  { date: "14 Nis", actual: null, predicted: 95000, confidence: 72 }
]

// Creative Fatigue Detection
const creativeFatigueData = [
  {
    adName: "Yaz Koleksiyonu 2026",
    daysActive: 12,
    fatigueScore: 35,
    status: "healthy",
    frequencyCap: 2.8,
    engagementTrend: -5,
    recommendation: "Performans stabil, devam edin"
  },
  {
    adName: "İndirim Kampanyası",
    daysActive: 18,
    fatigueScore: 72,
    status: "warning",
    frequencyCap: 4.2,
    engagementTrend: -18,
    recommendation: "Kreatif yenileme önerilir"
  },
  {
    adName: "Yeni Ürün Lansmanı",
    daysActive: 25,
    fatigueScore: 88,
    status: "critical",
    frequencyCap: 5.8,
    engagementTrend: -32,
    recommendation: "Acil kreatif değişikliği gerekli"
  }
]

// Sentiment Analysis Data
const sentimentData = [
  { date: "01 Nis", positive: 68, neutral: 22, negative: 10 },
  { date: "02 Nis", positive: 72, neutral: 20, negative: 8 },
  { date: "03 Nis", positive: 65, neutral: 25, negative: 10 },
  { date: "04 Nis", positive: 78, neutral: 15, negative: 7 },
  { date: "05 Nis", positive: 75, neutral: 18, negative: 7 },
  { date: "06 Nis", positive: 82, neutral: 12, negative: 6 },
  { date: "07 Nis", positive: 85, neutral: 10, negative: 5 }
]

// Optimal Posting Times
const optimalTimesData = [
  { hour: "00:00", engagement: 15, conversions: 8 },
  { hour: "03:00", engagement: 8, conversions: 4 },
  { hour: "06:00", engagement: 22, conversions: 12 },
  { hour: "09:00", engagement: 65, conversions: 42 },
  { hour: "12:00", engagement: 88, conversions: 68 },
  { hour: "15:00", engagement: 72, conversions: 55 },
  { hour: "18:00", engagement: 95, conversions: 82 },
  { hour: "21:00", engagement: 78, conversions: 65 }
]

// Anomaly Detection
const anomalies = [
  {
    type: "spike",
    metric: "CTR",
    date: "06 Nis",
    value: 8.2,
    expected: 6.1,
    deviation: "+34%",
    severity: "info",
    reason: "Viral içerik etkisi tespit edildi"
  },
  {
    type: "drop",
    metric: "Dönüşüm",
    date: "04 Nis",
    value: 3.8,
    expected: 6.2,
    deviation: "-39%",
    severity: "warning",
    reason: "Rakip kampanya etkisi olabilir"
  },
  {
    type: "spike",
    metric: "Harcama",
    date: "07 Nis",
    value: 2400,
    expected: 1600,
    deviation: "+50%",
    severity: "critical",
    reason: "Otomatik bütçe artışı tetiklendi"
  }
]

// Competitor Insights
const competitorData = [
  {
    competitor: "Rakip A",
    estimatedSpend: 45000,
    adCount: 23,
    topPerformingType: "Video",
    marketShare: 28,
    trend: "up"
  },
  {
    competitor: "Rakip B",
    estimatedSpend: 38000,
    adCount: 18,
    topPerformingType: "Carousel",
    marketShare: 22,
    trend: "stable"
  },
  {
    competitor: "Sizin Markanız",
    estimatedSpend: 32000,
    adCount: 15,
    topPerformingType: "Video",
    marketShare: 19,
    trend: "up"
  }
]

export function AdAnalysisDashboard() {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState("7d")

  const handleRefresh = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 1500)
  }

  // Calculate summary metrics
  const totalImpressions = performanceData.reduce((sum, d) => sum + d.impressions, 0)
  const totalClicks = performanceData.reduce((sum, d) => sum + d.clicks, 0)
  const totalConversions = performanceData.reduce((sum, d) => sum + d.conversions, 0)
  const totalSpend = performanceData.reduce((sum, d) => sum + d.spend, 0)
  const avgCTR = ((totalClicks / totalImpressions) * 100).toFixed(2)
  const avgCPC = (totalSpend / totalClicks).toFixed(2)
  const conversionRate = ((totalConversions / totalClicks) * 100).toFixed(2)

  const getAdTypeIcon = (type: string) => {
    switch (type) {
      case "video": return <IconVideo className="h-4 w-4" />
      case "image": return <IconPhoto className="h-4 w-4" />
      case "carousel": return <IconChartBar className="h-4 w-4" />
      case "story": return <IconPlayerPlay className="h-4 w-4" />
      default: return <IconPhoto className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reklam Analizi</h1>
          <p className="text-muted-foreground">Sosyal medya reklam performansınızı takip edin</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant={selectedPeriod === "7d" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod("7d")}
            >
              7 Gün
            </Button>
            <Button
              variant={selectedPeriod === "30d" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod("30d")}
            >
              30 Gün
            </Button>
            <Button
              variant={selectedPeriod === "90d" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPeriod("90d")}
            >
              90 Gün
            </Button>
          </div>
          <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isLoading}>
            <IconRefresh className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Yenile
          </Button>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="cursor-pointer transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Gösterim</CardTitle>
              <IconEye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalImpressions.toLocaleString()}</div>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <IconTrendingUp className="h-3 w-3" />
                <span>+12.5% önceki döneme göre</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="cursor-pointer transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tıklama Oranı</CardTitle>
              <IconClick className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">%{avgCTR}</div>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <IconTrendingUp className="h-3 w-3" />
                <span>+8.2% önceki döneme göre</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="cursor-pointer transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dönüşüm Oranı</CardTitle>
              <IconTarget className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">%{conversionRate}</div>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <IconTrendingUp className="h-3 w-3" />
                <span>+15.3% önceki döneme göre</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="cursor-pointer transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Harcama</CardTitle>
              <IconCurrencyDollar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₺{totalSpend.toLocaleString()}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Ortalama TBM: ₺{avgCPC}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="ads">Reklamlar</TabsTrigger>
          <TabsTrigger value="audience">Hedef Kitle</TabsTrigger>
          <TabsTrigger value="insights">İçgörüler</TabsTrigger>
          <TabsTrigger value="predictive">AI Tahmin</TabsTrigger>
          <TabsTrigger value="fatigue">Yorgunluk</TabsTrigger>
          <TabsTrigger value="sentiment">Duygu</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Performance Trend */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconChartBar className="h-5 w-5 text-primary" />
                    Performans Trendi
                  </CardTitle>
                  <CardDescription>Son 7 günlük gösterim ve tıklama verileri</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="impressions"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorImpressions)"
                        name="Gösterim"
                      />
                      <Area
                        type="monotone"
                        dataKey="clicks"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorClicks)"
                        name="Tıklama"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Ad Type Distribution */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconSparkles className="h-5 w-5 text-primary" />
                    Reklam Türü Dağılımı
                  </CardTitle>
                  <CardDescription>Reklam türlerine göre performans</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={adTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {adTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Conversion Funnel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconTarget className="h-5 w-5 text-primary" />
                    Dönüşüm Hunisi
                  </CardTitle>
                  <CardDescription>Kullanıcı yolculuğu analizi</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Gösterim</span>
                      <span className="text-muted-foreground">{totalImpressions.toLocaleString()}</span>
                    </div>
                    <Progress value={100} className="h-3" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Tıklama</span>
                      <span className="text-muted-foreground">{totalClicks.toLocaleString()} (%{avgCTR})</span>
                    </div>
                    <Progress value={parseFloat(avgCTR) * 10} className="h-3" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Dönüşüm</span>
                      <span className="text-muted-foreground">{totalConversions.toLocaleString()} (%{conversionRate})</span>
                    </div>
                    <Progress value={parseFloat(conversionRate) * 10} className="h-3" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Spend Analysis */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconCurrencyDollar className="h-5 w-5 text-primary" />
                    Harcama Analizi
                  </CardTitle>
                  <CardDescription>Günlük reklam harcaması trendi</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number) => [`₺${value}`, 'Harcama']}
                      />
                      <Bar dataKey="spend" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Ads Tab */}
        <TabsContent value="ads" className="space-y-4">
          {topAds.map((ad, index) => (
            <motion.div
              key={ad.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="cursor-pointer transition-all hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        {getAdTypeIcon(ad.type)}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{ad.name}</CardTitle>
                        <CardDescription className="capitalize">{ad.type} reklam</CardDescription>
                      </div>
                    </div>
                    <Badge variant={ad.status === "active" ? "default" : "secondary"}>
                      {ad.status === "active" ? "Aktif" : "Duraklatıldı"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Gösterim</p>
                      <p className="text-xl font-bold">{ad.impressions.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Tıklama</p>
                      <p className="text-xl font-bold">{ad.clicks.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">%{ad.ctr} CTR</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Dönüşüm</p>
                      <p className="text-xl font-bold">{ad.conversions}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">ROAS</p>
                      <p className="text-xl font-bold">{ad.roas}x</p>
                      <p className="text-xs text-muted-foreground">₺{ad.spend} harcama</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        {/* Audience Tab */}
        <TabsContent value="audience" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconUsers className="h-5 w-5 text-primary" />
                Hedef Kitle Performansı
              </CardTitle>
              <CardDescription>Yaş gruplarına göre etkileşim analizi</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={audienceData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="segment" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar name="Etkileşim" dataKey="engagement" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Radar name="Erişim" dataKey="reach" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                  <Radar name="Dönüşüm" dataKey="conversion" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                  <Legend />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          {insights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="cursor-pointer transition-all hover:shadow-lg">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full ${
                      insight.type === 'success' ? 'bg-green-500/10' :
                      insight.type === 'warning' ? 'bg-yellow-500/10' :
                      'bg-blue-500/10'
                    }`}>
                      {insight.type === 'success' ? (
                        <IconTrendingUp className="h-6 w-6 text-green-500" />
                      ) : insight.type === 'warning' ? (
                        <IconAlertCircle className="h-6 w-6 text-yellow-500" />
                      ) : (
                        <IconBulb className="h-6 w-6 text-blue-500" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{insight.title}</h4>
                        <Badge variant={insight.impact === 'high' ? 'default' : 'secondary'} className="text-xs">
                          {insight.impact === 'high' ? 'Yüksek Etki' : 'Orta Etki'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                      <div className="flex items-center gap-2 pt-2">
                        <IconArrowUpRight className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-primary">{insight.action}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        {/* AI Predictive Analytics Tab */}
        <TabsContent value="predictive" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconBrain className="h-5 w-5 text-purple-500" />
                  Performans Tahmini (7 Gün)
                </CardTitle>
                <CardDescription>AI destekli gelecek performans projeksiyonu</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={predictiveData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      name="Gerçek"
                      dot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Tahmin"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconClock className="h-5 w-5 text-blue-500" />
                  Optimal Yayın Zamanları
                </CardTitle>
                <CardDescription>En yüksek etkileşim saatleri</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={optimalTimesData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                    <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="engagement" fill="#3b82f6" radius={[8, 8, 0, 0]} name="Etkileşim" />
                    <Bar dataKey="conversions" fill="#10b981" radius={[8, 8, 0, 0]} name="Dönüşüm" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconTrophy className="h-5 w-5 text-yellow-500" />
                  Rakip Analizi & Pazar Payı
                </CardTitle>
                <CardDescription>Tahmini rakip harcama ve pazar konumunuz</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {competitorData.map((comp, index) => (
                    <div key={index} className="flex items-center gap-4 rounded-lg border p-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold">{comp.competitor}</h4>
                          {comp.trend === 'up' ? (
                            <IconTrendingUp className="h-4 w-4 text-green-500" />
                          ) : (
                            <IconTrendingDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Tahmini Harcama</p>
                            <p className="font-bold">₺{comp.estimatedSpend.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Reklam Sayısı</p>
                            <p className="font-bold">{comp.adCount}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">En İyi Tür</p>
                            <p className="font-bold">{comp.topPerformingType}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Pazar Payı</p>
                            <p className="font-bold">%{comp.marketShare}</p>
                          </div>
                        </div>
                        <Progress value={comp.marketShare * 3} className="mt-2 h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Creative Fatigue Tab */}
        <TabsContent value="fatigue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconFlame className="h-5 w-5 text-orange-500" />
                Kreatif Yorgunluk Analizi
              </CardTitle>
              <CardDescription>Reklam performans düşüşü ve yenileme önerileri</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {creativeFatigueData.map((ad, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="rounded-lg border p-4"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-lg">{ad.adName}</h4>
                        <p className="text-sm text-muted-foreground">{ad.daysActive} gün aktif</p>
                      </div>
                      <Badge
                        variant={
                          ad.status === 'healthy' ? 'default' :
                          ad.status === 'warning' ? 'secondary' : 'destructive'
                        }
                      >
                        {ad.status === 'healthy' ? 'Sağlıklı' :
                         ad.status === 'warning' ? 'Dikkat' : 'Kritik'}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Yorgunluk Skoru</p>
                        <div className="flex items-center gap-2">
                          <Progress value={ad.fatigueScore} className="h-2" />
                          <span className="text-sm font-bold">{ad.fatigueScore}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Frekans</p>
                        <p className="text-lg font-bold">{ad.frequencyCap}x</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Etkileşim Trendi</p>
                        <div className="flex items-center gap-1">
                          <IconTrendingDown className="h-4 w-4 text-red-500" />
                          <span className="text-lg font-bold text-red-500">{ad.engagementTrend}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                      <IconBulb className="h-5 w-5 text-primary" />
                      <span className="text-sm font-medium">{ad.recommendation}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sentiment Analysis Tab */}
        <TabsContent value="sentiment" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconMoodSmile className="h-5 w-5 text-green-500" />
                  Duygu Analizi Trendi
                </CardTitle>
                <CardDescription>Yorum ve etkileşim duygu dağılımı</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={sentimentData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="positive"
                      stackId="1"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.6}
                      name="Pozitif"
                    />
                    <Area
                      type="monotone"
                      dataKey="neutral"
                      stackId="1"
                      stroke="#6b7280"
                      fill="#6b7280"
                      fillOpacity={0.6}
                      name="Nötr"
                    />
                    <Area
                      type="monotone"
                      dataKey="negative"
                      stackId="1"
                      stroke="#ef4444"
                      fill="#ef4444"
                      fillOpacity={0.6}
                      name="Negatif"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconBolt className="h-5 w-5 text-yellow-500" />
                  Duygu Özeti
                </CardTitle>
                <CardDescription>Son 7 günlük genel duygu durumu</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                      <IconMoodSmile className="h-8 w-8 text-green-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">Pozitif</span>
                        <span className="text-2xl font-bold text-green-500">75%</span>
                      </div>
                      <Progress value={75} className="h-3" />
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-500/10">
                      <IconMoodEmpty className="h-8 w-8 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">Nötr</span>
                        <span className="text-2xl font-bold text-gray-500">17%</span>
                      </div>
                      <Progress value={17} className="h-3" />
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
                      <IconMoodSad className="h-8 w-8 text-red-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">Negatif</span>
                        <span className="text-2xl font-bold text-red-500">8%</span>
                      </div>
                      <Progress value={8} className="h-3" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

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
  IconTarget,
  IconRefresh,
  IconSparkles,
  IconTrophy,
  IconAlertCircle,
  IconChartBar,
  IconUsers,
  IconHeart,
  IconShare,
  IconPlayerPlay,
  IconPhoto,
  IconVideo,
  IconFlask,
  IconCheck,
  IconX
} from "@tabler/icons-react"
import {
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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts"

// Mock A/B test data
const activeTests = [
  {
    id: 1,
    name: "Başlık Testi - Yaz Kampanyası",
    status: "running",
    startDate: "2026-04-20",
    variants: [
      {
        id: "A",
        name: "Kontrol Grubu",
        headline: "Yaz İndirimleri Başladı!",
        impressions: 45000,
        clicks: 2800,
        conversions: 180,
        spend: 1200,
        ctr: 6.22,
        conversionRate: 6.43,
        cpc: 0.43,
        roas: 3.8
      },
      {
        id: "B",
        name: "Varyant B",
        headline: "%50'ye Varan Yaz Fırsatları",
        impressions: 46000,
        clicks: 3200,
        conversions: 220,
        spend: 1250,
        ctr: 6.96,
        conversionRate: 6.88,
        cpc: 0.39,
        roas: 4.2
      }
    ],
    winner: "B",
    confidence: 92,
    improvement: 22.2
  },
  {
    id: 2,
    name: "Görsel Testi - Ürün Görseli",
    status: "running",
    startDate: "2026-04-22",
    variants: [
      {
        id: "A",
        name: "Lifestyle Görsel",
        headline: "Yeni Koleksiyon",
        impressions: 38000,
        clicks: 2100,
        conversions: 145,
        spend: 980,
        ctr: 5.53,
        conversionRate: 6.90,
        cpc: 0.47,
        roas: 3.5
      },
      {
        id: "B",
        name: "Ürün Odaklı",
        headline: "Yeni Koleksiyon",
        impressions: 39000,
        clicks: 2450,
        conversions: 175,
        spend: 1020,
        ctr: 6.28,
        conversionRate: 7.14,
        cpc: 0.42,
        roas: 4.1
      }
    ],
    winner: "B",
    confidence: 87,
    improvement: 20.7
  },
  {
    id: 3,
    name: "CTA Testi - Aksiyon Butonu",
    status: "running",
    startDate: "2026-04-25",
    variants: [
      {
        id: "A",
        name: "Şimdi Al",
        headline: "Yeni Sezon Ürünleri",
        impressions: 28000,
        clicks: 1680,
        conversions: 98,
        spend: 720,
        ctr: 6.00,
        conversionRate: 5.83,
        cpc: 0.43,
        roas: 3.2
      },
      {
        id: "B",
        name: "Hemen Keşfet",
        headline: "Yeni Sezon Ürünleri",
        impressions: 27500,
        clicks: 1540,
        conversions: 95,
        spend: 700,
        ctr: 5.60,
        conversionRate: 6.17,
        cpc: 0.45,
        roas: 3.4
      }
    ],
    winner: null,
    confidence: 45,
    improvement: 5.9
  }
]

const completedTests = [
  {
    id: 4,
    name: "Video vs Görsel Testi",
    status: "completed",
    startDate: "2026-04-10",
    endDate: "2026-04-18",
    winner: "A",
    winnerName: "Video Reklam",
    improvement: 35.5,
    confidence: 98,
    result: "Video reklamlar %35.5 daha yüksek dönüşüm sağladı"
  },
  {
    id: 5,
    name: "Hedef Kitle Testi - Yaş Grubu",
    status: "completed",
    startDate: "2026-04-05",
    endDate: "2026-04-15",
    winner: "B",
    winnerName: "25-34 Yaş",
    improvement: 28.3,
    confidence: 95,
    result: "25-34 yaş grubu %28.3 daha iyi performans gösterdi"
  }
]

const performanceComparison = [
  { metric: "CTR", variantA: 6.22, variantB: 6.96 },
  { metric: "Dönüşüm", variantA: 6.43, variantB: 6.88 },
  { metric: "ROAS", variantA: 3.8, variantB: 4.2 },
  { metric: "Etkileşim", variantA: 5.2, variantB: 6.1 }
]

export function AdTestingDashboard() {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedTest, setSelectedTest] = useState(activeTests[0])

  const handleRefresh = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 1500)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running":
        return <Badge className="bg-blue-500">Devam Ediyor</Badge>
      case "completed":
        return <Badge className="bg-green-500">Tamamlandı</Badge>
      case "paused":
        return <Badge variant="secondary">Duraklatıldı</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getWinnerIcon = (variantId: string, winner: string | null) => {
    if (!winner) return null
    if (variantId === winner) {
      return <IconTrophy className="h-5 w-5 text-yellow-500" />
    }
    return null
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
          <h1 className="text-3xl font-bold tracking-tight">Reklam Testleri</h1>
          <p className="text-muted-foreground">A/B testleri ile reklam performansınızı optimize edin</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isLoading}>
            <IconRefresh className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Yenile
          </Button>
          <Button size="sm">
            <IconFlask className="mr-2 h-4 w-4" />
            Yeni Test Oluştur
          </Button>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktif Testler</CardTitle>
              <IconFlask className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeTests.length}</div>
              <p className="text-xs text-muted-foreground">Devam eden testler</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tamamlanan</CardTitle>
              <IconCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedTests.length}</div>
              <p className="text-xs text-muted-foreground">Son 30 gün</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ortalama İyileşme</CardTitle>
              <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">%24.8</div>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <IconTrendingUp className="h-3 w-3" />
                <span>Kazanan varyantlarda</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Güven Skoru</CardTitle>
              <IconTarget className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">%88</div>
              <p className="text-xs text-muted-foreground">Ortalama güvenilirlik</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Aktif Testler</TabsTrigger>
          <TabsTrigger value="completed">Tamamlanan</TabsTrigger>
          <TabsTrigger value="insights">İçgörüler</TabsTrigger>
        </TabsList>

        {/* Active Tests Tab */}
        <TabsContent value="active" className="space-y-6">
          {activeTests.map((test, index) => (
            <motion.div
              key={test.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{test.name}</CardTitle>
                      <CardDescription>Başlangıç: {test.startDate}</CardDescription>
                    </div>
                    {getStatusBadge(test.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Winner Indicator */}
                  {test.winner && test.confidence >= 85 && (
                    <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                      <div className="flex items-center gap-3">
                        <IconTrophy className="h-6 w-6 text-yellow-500" />
                        <div>
                          <p className="font-semibold">Kazanan Varyant: {test.winner}</p>
                          <p className="text-sm text-muted-foreground">
                            %{test.improvement} daha iyi performans • %{test.confidence} güven skoru
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Variants Comparison */}
                  <div className="grid gap-4 lg:grid-cols-2">
                    {test.variants.map((variant) => (
                      <Card key={variant.id} className={`${test.winner === variant.id ? 'border-green-500 border-2' : ''}`}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-lg flex items-center gap-2">
                                Varyant {variant.id}
                                {getWinnerIcon(variant.id, test.winner)}
                              </CardTitle>
                              <CardDescription>{variant.name}</CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="rounded-lg bg-muted p-3">
                            <p className="text-sm font-medium">{variant.headline}</p>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Gösterim</p>
                              <p className="text-lg font-bold">{variant.impressions.toLocaleString()}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Tıklama</p>
                              <p className="text-lg font-bold">{variant.clicks.toLocaleString()}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">CTR</p>
                              <p className="text-lg font-bold">%{variant.ctr}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Dönüşüm</p>
                              <p className="text-lg font-bold">{variant.conversions}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Dönüşüm Oranı</p>
                              <p className="text-lg font-bold">%{variant.conversionRate}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">ROAS</p>
                              <p className="text-lg font-bold">{variant.roas}x</p>
                            </div>
                          </div>

                          <div className="pt-2 border-t">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Harcama</span>
                              <span className="font-semibold">₺{variant.spend}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm mt-1">
                              <span className="text-muted-foreground">TBM</span>
                              <span className="font-semibold">₺{variant.cpc}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Performance Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Performans Karşılaştırması</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={[
                          { metric: "CTR", A: test.variants[0].ctr, B: test.variants[1].ctr },
                          { metric: "Dönüşüm", A: test.variants[0].conversionRate, B: test.variants[1].conversionRate },
                          { metric: "ROAS", A: test.variants[0].roas, B: test.variants[1].roas }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                          <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'hsl(var(--background))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                          />
                          <Legend />
                          <Bar dataKey="A" fill="#3b82f6" name="Varyant A" radius={[8, 8, 0, 0]} />
                          <Bar dataKey="B" fill="#8b5cf6" name="Varyant B" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Confidence Score */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">İstatistiksel Güven Skoru</span>
                      <span className="text-muted-foreground">%{test.confidence}</span>
                    </div>
                    <Progress value={test.confidence} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {test.confidence >= 95 ? "Sonuçlar çok güvenilir" :
                       test.confidence >= 85 ? "Sonuçlar güvenilir" :
                       "Daha fazla veri gerekli"}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <IconPlayerPlay className="mr-2 h-4 w-4" />
                      Kazananı Uygula
                    </Button>
                    <Button variant="outline" size="sm">
                      Testi Duraklat
                    </Button>
                    <Button variant="outline" size="sm">
                      Detaylı Rapor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        {/* Completed Tests Tab */}
        <TabsContent value="completed" className="space-y-4">
          {completedTests.map((test, index) => (
            <motion.div
              key={test.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{test.name}</CardTitle>
                      <CardDescription>
                        {test.startDate} - {test.endDate}
                      </CardDescription>
                    </div>
                    {getStatusBadge(test.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-4 rounded-lg border border-green-500/20 bg-green-500/10 p-4">
                    <IconTrophy className="h-8 w-8 flex-shrink-0 text-yellow-500" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">Kazanan: {test.winnerName}</h4>
                        <Badge className="bg-green-500">%{test.confidence} güven</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{test.result}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <IconTrendingUp className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-600">
                          %{test.improvement} performans artışı
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Detaylı Rapor
                    </Button>
                    <Button variant="outline" size="sm">
                      Benzer Test Oluştur
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Test Success Rate */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconChartBar className="h-5 w-5 text-primary" />
                  Test Başarı Oranı
                </CardTitle>
                <CardDescription>Anlamlı sonuç veren testler</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Başarılı Testler</span>
                    <span className="font-semibold">85%</span>
                  </div>
                  <Progress value={85} className="h-3" />
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Toplam Test</p>
                    <p className="text-2xl font-bold">12</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Anlamlı Sonuç</p>
                    <p className="text-2xl font-bold">10</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Best Performing Elements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconSparkles className="h-5 w-5 text-primary" />
                  En İyi Performans Gösteren
                </CardTitle>
                <CardDescription>Test edilen elementler</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10">
                      <IconVideo className="h-4 w-4 text-green-500" />
                    </div>
                    <span className="font-medium">Video Reklamlar</span>
                  </div>
                  <Badge className="bg-green-500">+35%</Badge>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
                      <IconTarget className="h-4 w-4 text-blue-500" />
                    </div>
                    <span className="font-medium">İndirim Vurgusu</span>
                  </div>
                  <Badge className="bg-blue-500">+28%</Badge>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/10">
                      <IconUsers className="h-4 w-4 text-purple-500" />
                    </div>
                    <span className="font-medium">25-34 Yaş Hedefleme</span>
                  </div>
                  <Badge className="bg-purple-500">+22%</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconSparkles className="h-5 w-5 text-primary" />
                  Test Önerileri
                </CardTitle>
                <CardDescription>Veriye dayalı optimizasyon önerileri</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg border p-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-green-500/10">
                    <IconTrendingUp className="h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold">Video İçerik Artırımı</h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Video reklamlarınız sürekli olarak görsel reklamlardan %30+ daha iyi performans gösteriyor.
                      Video içerik üretimine odaklanmanızı öneriyoruz.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border p-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-500/10">
                    <IconTarget className="h-5 w-5 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold">Hedef Kitle Segmentasyonu</h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      25-34 yaş grubu en yüksek dönüşüm oranına sahip. Bu segmente özel kampanyalar
                      oluşturarak ROI'nizi artırabilirsiniz.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border p-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-yellow-500/10">
                    <IconAlertCircle className="h-5 w-5 text-yellow-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold">CTA Optimizasyonu</h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      "Şimdi Al" CTA'sı düşük performans gösteriyor. Daha aksiyon odaklı ve aciliyet
                      yaratan CTA'lar test etmenizi öneriyoruz.
                    </p>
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

"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  IconTrendingUp,
  IconUsers,
  IconHeart,
  IconChartBar,
  IconSparkles,
  IconTarget,
  IconBulb,
  IconArrowUpRight,
  IconRefresh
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

interface CompetitorData {
  username: string
  follower_count: number
  engagement_rate: number
  growth_rate: number
  posting_frequency: string
  content_types: string[]
  ad_highlights: string[]
  growth_trend: string
}

interface AnalysisResults {
  competitors: CompetitorData[]
  differentiation_strategies: string[]
  market_opportunities: Array<{
    title: string
    description: string
    impact: string
  }>
  summary: string
}

interface DashboardProps {
  analysisId: number
}

export function CompetitorAnalysisDashboard({ analysisId }: DashboardProps) {
  const [results, setResults] = useState<AnalysisResults | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalysis()
  }, [analysisId])

  const fetchAnalysis = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/social-ad/competitor-analysis/${analysisId}`)

      if (!response.ok) {
        throw new Error("Analiz yüklenemedi")
      }

      const data = await response.json()
      console.log("API Response:", data)

      if (data.analysis_results) {
        console.log("Analysis Results:", data.analysis_results)
        setResults(data.analysis_results)
      } else {
        setError("Analiz sonuçları bulunamadı")
      }
    } catch (err) {
      console.error("Fetch error:", err)
      setError(err instanceof Error ? err.message : "Bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <IconRefresh className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Analiz yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (error || !results || !results.competitors || results.competitors.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">{error || "Analiz bulunamadı veya rakip verisi yok"}</p>
          <Button onClick={fetchAnalysis} className="mt-4" variant="outline">
            <IconRefresh className="mr-2 h-4 w-4" />
            Tekrar Dene
          </Button>
        </div>
      </div>
    )
  }

  // Prepare chart data
  const growthData = results.competitors.map(c => ({
    name: c.username,
    growth: c.growth_rate,
    engagement: c.engagement_rate
  }))

  const followerData = results.competitors.map(c => ({
    name: c.username,
    followers: c.follower_count
  }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rakip Analizi</h1>
          <p className="text-muted-foreground">{results.summary}</p>
        </div>
        <Button onClick={fetchAnalysis} variant="outline" size="sm">
          <IconRefresh className="mr-2 h-4 w-4" />
          Yenile
        </Button>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Rakip</CardTitle>
              <IconUsers className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{results.competitors.length}</div>
              <p className="text-xs text-muted-foreground">Analiz edilen hesap</p>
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
              <CardTitle className="text-sm font-medium">Ortalama Etkileşim</CardTitle>
              <IconHeart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                %{(results.competitors.reduce((sum, c) => sum + c.engagement_rate, 0) / results.competitors.length).toFixed(1)}
              </div>
              <p className="text-xs text-muted-foreground">Engagement rate</p>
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
              <CardTitle className="text-sm font-medium">Ortalama Büyüme</CardTitle>
              <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                %{(results.competitors.reduce((sum, c) => sum + c.growth_rate, 0) / results.competitors.length).toFixed(1)}
              </div>
              <p className="text-xs text-muted-foreground">Son 3 ay</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="competitors">Rakipler</TabsTrigger>
          <TabsTrigger value="strategies">Stratejiler</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Growth Comparison Chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconTrendingUp className="h-5 w-5 text-primary" />
                    Büyüme Karşılaştırması
                  </CardTitle>
                  <CardDescription>Rakiplerin son 3 aylık büyüme oranları</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={growthData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        label={{ value: 'Büyüme %', angle: -90, position: 'insideLeft', color: 'white', }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          color: 'hsl(var(--foreground))'
                        }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                        formatter={(value: number) => [`%${value}`, 'Büyüme']}
                      />
                      <Bar
                        dataKey="growth"
                        fill="#3b82f6"
                        radius={[8, 8, 0, 0]}
                        animationDuration={1000}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Follower Comparison */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconUsers className="h-5 w-5 text-primary" />
                    Takipçi Karşılaştırması
                  </CardTitle>
                  <CardDescription>Rakiplerin mevcut takipçi sayıları</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={followerData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          color: 'hsl(var(--foreground))'
                        }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                        formatter={(value: number) => [value.toLocaleString(), 'Takipçi']}
                      />
                      <Bar
                        dataKey="followers"
                        fill="#10b981"
                        radius={[0, 8, 8, 0]}
                        animationDuration={1000}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Engagement vs Growth */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconChartBar className="h-5 w-5 text-primary" />
                    Etkileşim & Büyüme İlişkisi
                  </CardTitle>
                  <CardDescription>Etkileşim oranı ile büyüme karşılaştırması</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={growthData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          color: 'hsl(var(--foreground))'
                        }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Legend
                        wrapperStyle={{ color: 'hsl(var(--foreground))' }}
                        iconType="line"
                        formatter={(value) => <span style={{ color: 'hsl(var(--foreground))' }}>{value}</span>}
                      />
                      <Line
                        type="monotone"
                        dataKey="engagement"
                        stroke="#f59e0b"
                        strokeWidth={3}
                        name="Etkileşim %"
                        dot={{ fill: '#f59e0b', r: 5 }}
                        animationDuration={1000}
                      />
                      <Line
                        type="monotone"
                        dataKey="growth"
                        stroke="#8b5cf6"
                        strokeWidth={3}
                        name="Büyüme %"
                        dot={{ fill: '#8b5cf6', r: 5 }}
                        animationDuration={1000}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Market Opportunities */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconBulb className="h-5 w-5 text-primary" />
                    Pazar Fırsatları
                  </CardTitle>
                  <CardDescription>Rakiplerinizin zayıf olduğu alanlar</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {results.market_opportunities.map((opportunity, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${opportunity.impact === 'high' ? 'bg-green-500/10' : 'bg-yellow-500/10'
                        }`}>
                        <IconArrowUpRight className={`h-5 w-5 ${opportunity.impact === 'high' ? 'text-green-500' : 'text-yellow-500'
                          }`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{opportunity.title}</h4>
                          <Badge variant={opportunity.impact === 'high' ? 'default' : 'secondary'} className="text-xs">
                            {opportunity.impact === 'high' ? 'Yüksek Etki' : 'Orta Etki'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{opportunity.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Competitors Tab */}
        <TabsContent value="competitors" className="space-y-4">
          {results.competitors.map((competitor, index) => (
            <motion.div
              key={competitor.username}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">@{competitor.username}</CardTitle>
                      <CardDescription className="mt-1">{competitor.posting_frequency} paylaşım</CardDescription>
                    </div>
                    <Badge variant="outline" className="text-base">
                      <IconTrendingUp className="mr-1 h-4 w-4" />
                      %{competitor.growth_rate} büyüme
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Stats Grid */}
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-lg border p-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <IconUsers className="h-4 w-4" />
                        Takipçi
                      </div>
                      <div className="mt-2 text-2xl font-bold">{competitor.follower_count.toLocaleString()}</div>
                    </div>
                    <div className="rounded-lg border p-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <IconHeart className="h-4 w-4" />
                        Etkileşim
                      </div>
                      <div className="mt-2 text-2xl font-bold">%{competitor.engagement_rate}</div>
                    </div>
                    <div className="rounded-lg border p-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <IconSparkles className="h-4 w-4" />
                        İçerik Türü
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {competitor.content_types.map((type, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div>
                    <h4 className="mb-3 font-semibold">Öne Çıkan Özellikler</h4>
                    <div className="grid gap-2 md:grid-cols-2">
                      {competitor.ad_highlights.map((highlight, idx) => (
                        <div key={idx} className="flex items-start gap-2 rounded-lg border p-3">
                          <IconSparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                          <span className="text-sm">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Growth Trend */}
                  <div className="rounded-lg bg-muted p-4">
                    <h4 className="mb-2 font-semibold">Büyüme Trendi</h4>
                    <p className="text-sm text-muted-foreground">{competitor.growth_trend}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        {/* Strategies Tab */}
        <TabsContent value="strategies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconTarget className="h-5 w-5" />
                Farklılaşma Stratejileri
              </CardTitle>
              <CardDescription>
                Rakiplerinizden sıyrılmak için öneriler
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {results.differentiation_strategies.map((strategy, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <span className="text-sm font-bold text-primary">{index + 1}</span>
                    </div>
                    <p className="flex-1 pt-1 text-sm">{strategy}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

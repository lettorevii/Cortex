"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  IconArrowLeft,
  IconTrendingUp,
  IconTarget,
  IconBulb,
  IconChartBar,
  IconUsers,
  IconSparkles
} from "@tabler/icons-react"

interface CompetitorStrategy {
  username: string
  strategy: string
  ad_highlights: string[]
  growth_trend: string
  estimated_growth_rate: string
}

interface AnalysisResults {
  competitor_strategies: CompetitorStrategy[]
  differentiation_strategies: string[]
  ad_recommendations: {
    content_ideas: string[]
    targeting_tips: string[]
    budget_allocation: string
    best_practices: string[]
  }
  market_opportunities: string
}

interface AnalysisData {
  id: number
  business_category: string
  instagram_followers: string
  ad_budget: string
  competitors: string[]
  analysis_status: string
  analysis_results: AnalysisResults | null
}

export function CompetitorAnalysisResults({ analysisId }: { analysisId: number }) {
  const router = useRouter()
  const [data, setData] = useState<AnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await fetch(`/api/social-ad/competitor-analysis/${analysisId}`)

        if (!response.ok) {
          throw new Error("Analiz bulunamadı")
        }

        const result = await response.json()
        setData(result)

        // Poll if still processing
        if (result.analysis_status === "pending" || result.analysis_status === "processing") {
          setTimeout(fetchAnalysis, 5000)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Bir hata oluştu")
      } finally {
        setLoading(false)
      }
    }

    fetchAnalysis()
  }, [analysisId])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <Card className="p-8 text-center">
        <p className="text-destructive">{error || "Analiz bulunamadı"}</p>
        <Button onClick={() => router.push("/social-ad/competitor-analysis")} className="mt-4">
          Yeni Analiz Başlat
        </Button>
      </Card>
    )
  }

  if (data.analysis_status === "pending" || data.analysis_status === "processing") {
    return (
      <Card className="p-8 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="mx-auto mb-4 h-12 w-12"
        >
          <IconSparkles className="h-12 w-12 text-primary" />
        </motion.div>
        <h2 className="mb-2 text-xl font-bold">Analiz Yapılıyor...</h2>
        <p className="text-muted-foreground">
          Rakipleriniz analiz ediliyor. Bu işlem birkaç dakika sürebilir.
        </p>
      </Card>
    )
  }

  if (data.analysis_status === "failed") {
    return (
      <Card className="p-8 text-center">
        <p className="text-destructive">Analiz başarısız oldu</p>
        <Button onClick={() => router.push("/social-ad/competitor-analysis")} className="mt-4">
          Tekrar Dene
        </Button>
      </Card>
    )
  }

  const results = data.analysis_results

  if (!results) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()}>
          <IconArrowLeft className="mr-2 h-4 w-4" />
          Geri
        </Button>
        <Badge variant="outline" className="text-green-600">
          Analiz Tamamlandı
        </Badge>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconChartBar className="h-5 w-5" />
            Genel Bakış
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Kategori</p>
              <p className="font-semibold">{data.business_category}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Takipçi Aralığı</p>
              <p className="font-semibold">{data.instagram_followers}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Bütçe</p>
              <p className="font-semibold">{data.ad_budget}</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Analiz Edilen Rakipler</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {data.competitors.map((competitor, index) => (
                <Badge key={index} variant="secondary">
                  {competitor}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Competitor Strategies */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconUsers className="h-5 w-5" />
            Rakip Stratejileri
          </CardTitle>
          <CardDescription>
            Rakiplerinizin kullandığı stratejiler ve büyüme trendleri
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {results.competitor_strategies.map((competitor, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-lg border p-4"
            >
              <div className="mb-3 flex items-start justify-between">
                <h3 className="font-semibold">{competitor.username}</h3>
                <Badge variant="outline" className="text-green-600">
                  <IconTrendingUp className="mr-1 h-3 w-3" />
                  {competitor.estimated_growth_rate}
                </Badge>
              </div>
              <p className="mb-3 text-sm text-muted-foreground">{competitor.strategy}</p>
              <div className="mb-3">
                <p className="mb-2 text-sm font-medium">Öne Çıkan Özellikler:</p>
                <ul className="space-y-1">
                  {competitor.ad_highlights.map((highlight, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground">
                      • {highlight}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded bg-muted p-3">
                <p className="text-sm">
                  <span className="font-medium">Büyüme Trendi:</span> {competitor.growth_trend}
                </p>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>

      {/* Differentiation Strategies */}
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
          <ul className="space-y-3">
            {results.differentiation_strategies.map((strategy, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-3 rounded-lg border p-4"
              >
                <IconSparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                <span>{strategy}</span>
              </motion.li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Ad Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconBulb className="h-5 w-5" />
            Reklam Önerileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="mb-3 font-semibold">İçerik Fikirleri</h3>
            <ul className="space-y-2">
              {results.ad_recommendations.content_ideas.map((idea, index) => (
                <li key={index} className="text-sm text-muted-foreground">
                  • {idea}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-semibold">Hedefleme İpuçları</h3>
            <ul className="space-y-2">
              {results.ad_recommendations.targeting_tips.map((tip, index) => (
                <li key={index} className="text-sm text-muted-foreground">
                  • {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-muted p-4">
            <h3 className="mb-2 font-semibold">Bütçe Dağılımı</h3>
            <p className="text-sm">{results.ad_recommendations.budget_allocation}</p>
          </div>

          <div>
            <h3 className="mb-3 font-semibold">En İyi Uygulamalar</h3>
            <ul className="space-y-2">
              {results.ad_recommendations.best_practices.map((practice, index) => (
                <li key={index} className="text-sm text-muted-foreground">
                  • {practice}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Market Opportunities */}
      <Card>
        <CardHeader>
          <CardTitle>Pazar Fırsatları</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{results.market_opportunities}</p>
        </CardContent>
      </Card>
    </div>
  )
}

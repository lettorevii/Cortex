"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  IconCurrencyDollar,
  IconTrendingUp,
  IconTrendingDown,
  IconChartBar,
  IconUsers,
  IconClick,
  IconShoppingCart,
  IconPercentage,
  IconCalculator,
  IconRefresh,
  IconDownload,
  IconInfoCircle
} from "@tabler/icons-react"
import { cn } from "@/lib/utils"

interface ROIMetrics {
  totalSpend: number
  impressions: number
  clicks: number
  conversions: number
  revenue: number
  ctr: number
  cpc: number
  cpa: number
  conversionRate: number
  roas: number
  roi: number
  profit: number
}

export function ROICalculator() {
  const [adSpend, setAdSpend] = useState<string>("10000")
  const [impressions, setImpressions] = useState<string>("500000")
  const [clicks, setClicks] = useState<string>("15000")
  const [conversions, setConversions] = useState<string>("450")
  const [revenue, setRevenue] = useState<string>("45000")
  const [additionalCosts, setAdditionalCosts] = useState<string>("2000")

  const metrics = useMemo<ROIMetrics>(() => {
    const spend = parseFloat(adSpend) || 0
    const impr = parseFloat(impressions) || 0
    const clk = parseFloat(clicks) || 0
    const conv = parseFloat(conversions) || 0
    const rev = parseFloat(revenue) || 0
    const addCosts = parseFloat(additionalCosts) || 0

    const totalSpend = spend + addCosts
    const ctr = impr > 0 ? (clk / impr) * 100 : 0
    const cpc = clk > 0 ? spend / clk : 0
    const cpa = conv > 0 ? totalSpend / conv : 0
    const conversionRate = clk > 0 ? (conv / clk) * 100 : 0
    const roas = totalSpend > 0 ? rev / totalSpend : 0
    const profit = rev - totalSpend
    const roi = totalSpend > 0 ? ((profit / totalSpend) * 100) : 0

    return {
      totalSpend,
      impressions: impr,
      clicks: clk,
      conversions: conv,
      revenue: rev,
      ctr,
      cpc,
      cpa,
      conversionRate,
      roas,
      roi,
      profit
    }
  }, [adSpend, impressions, clicks, conversions, revenue, additionalCosts])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 2
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('tr-TR').format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`
  }

  const getROIStatus = (roi: number) => {
    if (roi > 100) return { label: "Mükemmel", color: "text-green-600", bgColor: "bg-green-500/10" }
    if (roi > 50) return { label: "İyi", color: "text-blue-600", bgColor: "bg-blue-500/10" }
    if (roi > 0) return { label: "Pozitif", color: "text-yellow-600", bgColor: "bg-yellow-500/10" }
    return { label: "Negatif", color: "text-red-600", bgColor: "bg-red-500/10" }
  }

  const handleReset = () => {
    setAdSpend("10000")
    setImpressions("500000")
    setClicks("15000")
    setConversions("450")
    setRevenue("45000")
    setAdditionalCosts("2000")
  }

  const handleExport = () => {
    const data = {
      tarih: new Date().toLocaleDateString('tr-TR'),
      girdi: {
        reklamHarcamasi: parseFloat(adSpend),
        goruntulemeler: parseFloat(impressions),
        tiklamalar: parseFloat(clicks),
        donusumler: parseFloat(conversions),
        gelir: parseFloat(revenue),
        ekMaliyetler: parseFloat(additionalCosts)
      },
      metrikler: {
        toplamHarcama: metrics.totalSpend,
        CTR: metrics.ctr,
        CPC: metrics.cpc,
        CPA: metrics.cpa,
        donusumOrani: metrics.conversionRate,
        ROAS: metrics.roas,
        ROI: metrics.roi,
        kar: metrics.profit
      }
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `roi-hesaplama-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const roiStatus = getROIStatus(metrics.roi)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ROI Hesaplayıcı</h1>
          <p className="text-muted-foreground mt-2">
            Reklam kampanyalarınızın yatırım getirisini detaylı şekilde hesaplayın
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReset}>
            <IconRefresh className="h-4 w-4 mr-2" />
            Sıfırla
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <IconDownload className="h-4 w-4 mr-2" />
            Dışa Aktar
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconCalculator className="h-5 w-5" />
                Kampanya Verileri
              </CardTitle>
              <CardDescription>
                Kampanya metriklerinizi girin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="adSpend">Reklam Harcaması (₺)</Label>
                <Input
                  id="adSpend"
                  type="number"
                  value={adSpend}
                  onChange={(e) => setAdSpend(e.target.value)}
                  placeholder="10000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="impressions">Görüntülemeler</Label>
                <Input
                  id="impressions"
                  type="number"
                  value={impressions}
                  onChange={(e) => setImpressions(e.target.value)}
                  placeholder="500000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clicks">Tıklamalar</Label>
                <Input
                  id="clicks"
                  type="number"
                  value={clicks}
                  onChange={(e) => setClicks(e.target.value)}
                  placeholder="15000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="conversions">Dönüşümler</Label>
                <Input
                  id="conversions"
                  type="number"
                  value={conversions}
                  onChange={(e) => setConversions(e.target.value)}
                  placeholder="450"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="revenue">Gelir (₺)</Label>
                <Input
                  id="revenue"
                  type="number"
                  value={revenue}
                  onChange={(e) => setRevenue(e.target.value)}
                  placeholder="45000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="additionalCosts">Ek Maliyetler (₺)</Label>
                <Input
                  id="additionalCosts"
                  type="number"
                  value={additionalCosts}
                  onChange={(e) => setAdditionalCosts(e.target.value)}
                  placeholder="2000"
                />
                <p className="text-xs text-muted-foreground">
                  Ajans ücreti, içerik üretimi vb.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Main ROI Card */}
          <Card className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl">Yatırım Getirisi (ROI)</CardTitle>
                <Badge className={cn("text-sm", roiStatus.bgColor, roiStatus.color)}>
                  {roiStatus.label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <IconPercentage className="h-4 w-4" />
                    <span className="text-sm">ROI</span>
                  </div>
                  <div className={cn("text-4xl font-bold", roiStatus.color)}>
                    {formatPercentage(metrics.roi)}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <IconCurrencyDollar className="h-4 w-4" />
                    <span className="text-sm">Kar</span>
                  </div>
                  <div className={cn("text-4xl font-bold", metrics.profit >= 0 ? "text-green-600" : "text-red-600")}>
                    {formatCurrency(metrics.profit)}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <IconTrendingUp className="h-4 w-4" />
                    <span className="text-sm">ROAS</span>
                  </div>
                  <div className="text-4xl font-bold">
                    {metrics.roas.toFixed(2)}x
                  </div>
                </motion.div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Metrics */}
          <Tabs defaultValue="performance" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="performance">Performans</TabsTrigger>
              <TabsTrigger value="costs">Maliyetler</TabsTrigger>
              <TabsTrigger value="insights">İçgörüler</TabsTrigger>
            </TabsList>

            <TabsContent value="performance" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconClick className="h-4 w-4 text-blue-500" />
                      Tıklama Oranı (CTR)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatPercentage(metrics.ctr)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatNumber(metrics.clicks)} tıklama / {formatNumber(metrics.impressions)} görüntüleme
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconShoppingCart className="h-4 w-4 text-green-500" />
                      Dönüşüm Oranı
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatPercentage(metrics.conversionRate)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatNumber(metrics.conversions)} dönüşüm / {formatNumber(metrics.clicks)} tıklama
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconUsers className="h-4 w-4 text-purple-500" />
                      Toplam Erişim
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatNumber(metrics.impressions)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Görüntüleme sayısı
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconChartBar className="h-4 w-4 text-orange-500" />
                      Toplam Gelir
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.revenue)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatNumber(metrics.conversions)} dönüşümden
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="costs" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconCurrencyDollar className="h-4 w-4 text-blue-500" />
                      Tıklama Başına Maliyet (CPC)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.cpc)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Her tıklama için ödenen ortalama
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconShoppingCart className="h-4 w-4 text-green-500" />
                      Dönüşüm Başına Maliyet (CPA)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.cpa)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Her dönüşüm için ödenen ortalama
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconCurrencyDollar className="h-4 w-4 text-purple-500" />
                      Toplam Harcama
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(metrics.totalSpend)}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Reklam + ek maliyetler
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <IconPercentage className="h-4 w-4 text-orange-500" />
                      Maliyet / Gelir Oranı
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {metrics.revenue > 0 ? formatPercentage((metrics.totalSpend / metrics.revenue) * 100) : "0%"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Gelirin yüzde kaçı maliyete gidiyor
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="insights" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <IconInfoCircle className="h-5 w-5" />
                    Performans Analizi
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* ROI Analysis */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">ROI Durumu</span>
                      <Badge className={cn(roiStatus.bgColor, roiStatus.color)}>
                        {roiStatus.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {metrics.roi > 100 && "Kampanyanız mükemmel performans gösteriyor! Harcadığınız her 1₺ için " + (metrics.roas).toFixed(2) + "₺ gelir elde ediyorsunuz."}
                      {metrics.roi > 50 && metrics.roi <= 100 && "Kampanyanız iyi performans gösteriyor. Optimizasyon ile daha da iyileştirilebilir."}
                      {metrics.roi > 0 && metrics.roi <= 50 && "Kampanyanız pozitif getiri sağlıyor ancak optimizasyon gerekiyor."}
                      {metrics.roi <= 0 && "Kampanyanız zarar ediyor. Acil optimizasyon veya durdurma gerekiyor."}
                    </p>
                  </div>

                  {/* CTR Analysis */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Tıklama Oranı</span>
                      <Badge variant={metrics.ctr > 2 ? "default" : "secondary"}>
                        {metrics.ctr > 2 ? "İyi" : "Geliştirilmeli"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {metrics.ctr > 2 && "CTR oranınız sektör ortalamasının üzerinde. Reklam kreatifiniz hedef kitlenizle iyi rezonans kuruyor."}
                      {metrics.ctr <= 2 && "CTR oranınız düşük. Reklam görseli, başlık veya hedefleme stratejinizi gözden geçirin."}
                    </p>
                  </div>

                  {/* Conversion Rate Analysis */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Dönüşüm Oranı</span>
                      <Badge variant={metrics.conversionRate > 3 ? "default" : "secondary"}>
                        {metrics.conversionRate > 3 ? "İyi" : "Geliştirilmeli"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {metrics.conversionRate > 3 && "Dönüşüm oranınız sağlıklı. Landing page ve kullanıcı deneyiminiz etkili."}
                      {metrics.conversionRate <= 3 && "Dönüşüm oranınız düşük. Landing page optimizasyonu, form basitleştirme veya güven unsurları eklemeyi deneyin."}
                    </p>
                  </div>

                  {/* ROAS Analysis */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">ROAS Performansı</span>
                      <Badge variant={metrics.roas > 3 ? "default" : "secondary"}>
                        {metrics.roas > 3 ? "Mükemmel" : metrics.roas > 2 ? "İyi" : "Zayıf"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {metrics.roas > 3 && "ROAS değeriniz mükemmel. Bütçe artırımı düşünebilirsiniz."}
                      {metrics.roas > 2 && metrics.roas <= 3 && "ROAS değeriniz kabul edilebilir seviyede. Optimizasyon ile artırılabilir."}
                      {metrics.roas <= 2 && "ROAS değeriniz düşük. Kampanya stratejinizi gözden geçirin."}
                    </p>
                  </div>

                  {/* Recommendations */}
                  <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <IconTrendingUp className="h-4 w-4" />
                      Öneriler
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {metrics.ctr < 2 && <li>• Reklam kreatifinizi ve başlığınızı A/B test edin</li>}
                      {metrics.conversionRate < 3 && <li>• Landing page hızını ve kullanıcı deneyimini optimize edin</li>}
                      {metrics.cpa > (metrics.revenue / metrics.conversions) && <li>• CPA değeriniz yüksek, hedefleme stratejinizi daraltın</li>}
                      {metrics.roi > 100 && <li>• Performans mükemmel, bütçe artırımı düşünün</li>}
                      {metrics.roi < 0 && <li>• Kampanyayı durdurun ve stratejiyi baştan değerlendirin</li>}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

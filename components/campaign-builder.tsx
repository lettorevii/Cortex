"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  IconArrowRight,
  IconArrowLeft,
  IconCheck,
  IconSparkles,
  IconTarget,
  IconPhoto,
  IconVideo,
  IconUsers,
  IconCalendar,
  IconCurrencyDollar,
  IconBulb,
  IconRocket,
  IconWand,
  IconChartBar,
  IconHeart,
  IconShare,
  IconEye
} from "@tabler/icons-react"
import { cn } from "@/lib/utils"

const campaignObjectives = [
  {
    id: "awareness",
    title: "Marka Bilinirliği",
    description: "Markanızı daha fazla kişiye ulaştırın",
    icon: IconEye,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  {
    id: "engagement",
    title: "Etkileşim",
    description: "İçeriklerinizle etkileşimi artırın",
    icon: IconHeart,
    color: "text-pink-500",
    bgColor: "bg-pink-500/10"
  },
  {
    id: "traffic",
    title: "Web Trafiği",
    description: "Sitenize daha fazla ziyaretçi çekin",
    icon: IconChartBar,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10"
  },
  {
    id: "conversions",
    title: "Dönüşüm",
    description: "Satış ve kayıt sayısını artırın",
    icon: IconTarget,
    color: "text-green-500",
    bgColor: "bg-green-500/10"
  }
]

const adFormats = [
  {
    id: "image",
    title: "Görsel Reklam",
    description: "Tek görsel ile dikkat çekin",
    icon: IconPhoto,
    recommended: false
  },
  {
    id: "video",
    title: "Video Reklam",
    description: "Hikayenizi video ile anlatın",
    icon: IconVideo,
    recommended: true
  },
  {
    id: "carousel",
    title: "Carousel",
    description: "Birden fazla görsel gösterin",
    icon: IconChartBar,
    recommended: false
  },
  {
    id: "story",
    title: "Story",
    description: "Tam ekran hikaye formatı",
    icon: IconSparkles,
    recommended: false
  }
]

const targetAudiences = [
  { id: "18-24", label: "18-24 Yaş", description: "Genç yetişkinler" },
  { id: "25-34", label: "25-34 Yaş", description: "Genç profesyoneller" },
  { id: "35-44", label: "35-44 Yaş", description: "Orta yaş profesyoneller" },
  { id: "45-54", label: "45-54 Yaş", description: "Deneyimli profesyoneller" },
  { id: "55+", label: "55+ Yaş", description: "Olgun kitle" }
]

const platforms = [
  { id: "instagram", label: "Instagram", icon: "📱" },
  { id: "facebook", label: "Facebook", icon: "👥" },
  { id: "twitter", label: "Twitter", icon: "🐦" },
  { id: "linkedin", label: "LinkedIn", icon: "💼" }
]

const budgetOptions = [
  { id: "daily", label: "Günlük Bütçe", description: "Her gün sabit harcama" },
  { id: "lifetime", label: "Toplam Bütçe", description: "Kampanya boyunca toplam" }
]

interface CampaignData {
  name: string
  objective: string
  format: string
  platforms: string[]
  targetAudience: string[]
  budgetType: string
  budget: string
  duration: string
  adContent: string
  targetUrl: string
}

const aiSuggestions = [
  {
    type: "objective",
    title: "Hedef Önerisi",
    suggestion: "Yeni ürün lansmanı için 'Dönüşüm' hedefi öneriyoruz",
    impact: "high"
  },
  {
    type: "format",
    title: "Format Önerisi",
    suggestion: "Video reklamlar %35 daha yüksek etkileşim alıyor",
    impact: "high"
  },
  {
    type: "audience",
    title: "Hedef Kitle",
    suggestion: "25-34 yaş grubu sizin için en uygun segment",
    impact: "medium"
  },
  {
    type: "budget",
    title: "Bütçe Önerisi",
    suggestion: "Günlük ₺150-200 arası optimal performans sağlar",
    impact: "medium"
  }
]

export function CampaignBuilder() {
  const [currentStep, setCurrentStep] = useState(0)
  const [campaignData, setCampaignData] = useState<CampaignData>({
    name: "",
    objective: "",
    format: "",
    platforms: [],
    targetAudience: [],
    budgetType: "daily",
    budget: "",
    duration: "7",
    adContent: "",
    targetUrl: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showAISuggestions, setShowAISuggestions] = useState(true)

  const steps = [
    { id: 0, title: "Kampanya Bilgileri", description: "Temel bilgiler" },
    { id: 1, title: "Hedef & Format", description: "Amaç ve format seçimi" },
    { id: 2, title: "Hedef Kitle", description: "Kitleyi belirleyin" },
    { id: 3, title: "Bütçe & Süre", description: "Bütçe ayarları" },
    { id: 4, title: "Reklam İçeriği", description: "İçerik oluşturun" },
    { id: 5, title: "Önizleme", description: "Son kontrol" }
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))

    console.log("Campaign Data:", campaignData)
    alert("Kampanya başarıyla oluşturuldu!")
    setIsSubmitting(false)
  }

  const updateCampaignData = (field: keyof CampaignData, value: any) => {
    setCampaignData(prev => ({ ...prev, [field]: value }))
  }

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return campaignData.name.length > 0
      case 1:
        return campaignData.objective && campaignData.format
      case 2:
        return campaignData.platforms.length > 0 && campaignData.targetAudience.length > 0
      case 3:
        return campaignData.budget && parseFloat(campaignData.budget) > 0
      case 4:
        return campaignData.adContent.length > 0
      default:
        return true
    }
  }

  const currentSuggestion = aiSuggestions[currentStep] || null

  return (
    <div className="mx-auto max-w-5xl py-8">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Yeni Kampanya Oluştur</h2>
            <p className="text-sm text-muted-foreground">
              Adım {currentStep + 1} / {steps.length}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAISuggestions(!showAISuggestions)}
          >
            <IconWand className="mr-2 h-4 w-4" />
            AI Önerileri {showAISuggestions ? "Gizle" : "Göster"}
          </Button>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center gap-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-1 items-center">
              <div className="flex flex-1 flex-col">
                <div className={cn(
                  "h-2 rounded-full transition-all",
                  index <= currentStep ? "bg-primary" : "bg-secondary"
                )} />
                <span className={cn(
                  "mt-2 text-xs font-medium",
                  index === currentStep ? "text-foreground" : "text-muted-foreground"
                )}>
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="mx-2 h-2 w-2 rounded-full bg-secondary" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>{steps[currentStep].title}</CardTitle>
                  <CardDescription>{steps[currentStep].description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Step 0: Campaign Info */}
                  {currentStep === 0 && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="campaign-name">Kampanya Adı *</Label>
                        <Input
                          id="campaign-name"
                          placeholder="Örn: Yaz Koleksiyonu 2026"
                          value={campaignData.name}
                          onChange={(e) => updateCampaignData("name", e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 1: Objective & Format */}
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label>Kampanya Hedefi *</Label>
                        <div className="grid gap-3 md:grid-cols-2">
                          {campaignObjectives.map((objective) => (
                            <motion.div
                              key={objective.id}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <Card
                                className={cn(
                                  "cursor-pointer transition-all",
                                  campaignData.objective === objective.id
                                    ? "border-primary bg-primary/5"
                                    : "hover:border-primary/50"
                                )}
                                onClick={() => updateCampaignData("objective", objective.id)}
                              >
                                <CardContent className="flex items-start gap-3 p-4">
                                  <div className={cn("rounded-lg p-2", objective.bgColor)}>
                                    <objective.icon className={cn("h-5 w-5", objective.color)} />
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-semibold">{objective.title}</h4>
                                    <p className="text-sm text-muted-foreground">
                                      {objective.description}
                                    </p>
                                  </div>
                                  {campaignData.objective === objective.id && (
                                    <IconCheck className="h-5 w-5 text-primary" />
                                  )}
                                </CardContent>
                              </Card>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label>Reklam Formatı *</Label>
                        <div className="grid gap-3 md:grid-cols-2">
                          {adFormats.map((format) => (
                            <motion.div
                              key={format.id}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <Card
                                className={cn(
                                  "cursor-pointer transition-all",
                                  campaignData.format === format.id
                                    ? "border-primary bg-primary/5"
                                    : "hover:border-primary/50"
                                )}
                                onClick={() => updateCampaignData("format", format.id)}
                              >
                                <CardContent className="flex items-start gap-3 p-4">
                                  <div className="rounded-lg bg-primary/10 p-2">
                                    <format.icon className="h-5 w-5 text-primary" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <h4 className="font-semibold">{format.title}</h4>
                                      {format.recommended && (
                                        <Badge variant="default" className="text-xs">
                                          Önerilen
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                      {format.description}
                                    </p>
                                  </div>
                                  {campaignData.format === format.id && (
                                    <IconCheck className="h-5 w-5 text-primary" />
                                  )}
                                </CardContent>
                              </Card>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Target Audience */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label>Platformlar *</Label>
                        <div className="grid gap-3 md:grid-cols-2">
                          {platforms.map((platform) => (
                            <div
                              key={platform.id}
                              className={cn(
                                "flex cursor-pointer items-center gap-3 rounded-lg border-2 p-4 transition-all",
                                campaignData.platforms.includes(platform.id)
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              )}
                              onClick={() => {
                                const platforms = campaignData.platforms.includes(platform.id)
                                  ? campaignData.platforms.filter(p => p !== platform.id)
                                  : [...campaignData.platforms, platform.id]
                                updateCampaignData("platforms", platforms)
                              }}
                            >
                              <Checkbox
                                checked={campaignData.platforms.includes(platform.id)}
                                onCheckedChange={() => {}}
                              />
                              <span className="text-2xl">{platform.icon}</span>
                              <span className="font-medium">{platform.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label>Yaş Grupları *</Label>
                        <div className="space-y-2">
                          {targetAudiences.map((audience) => (
                            <div
                              key={audience.id}
                              className={cn(
                                "flex cursor-pointer items-center gap-3 rounded-lg border-2 p-4 transition-all",
                                campaignData.targetAudience.includes(audience.id)
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50"
                              )}
                              onClick={() => {
                                const audiences = campaignData.targetAudience.includes(audience.id)
                                  ? campaignData.targetAudience.filter(a => a !== audience.id)
                                  : [...campaignData.targetAudience, audience.id]
                                updateCampaignData("targetAudience", audiences)
                              }}
                            >
                              <Checkbox
                                checked={campaignData.targetAudience.includes(audience.id)}
                                onCheckedChange={() => {}}
                              />
                              <div className="flex-1">
                                <p className="font-medium">{audience.label}</p>
                                <p className="text-sm text-muted-foreground">{audience.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Budget & Duration */}
                  {currentStep === 3 && (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <Label>Bütçe Tipi</Label>
                        <RadioGroup
                          value={campaignData.budgetType}
                          onValueChange={(value) => updateCampaignData("budgetType", value)}
                        >
                          {budgetOptions.map((option) => (
                            <div
                              key={option.id}
                              className={cn(
                                "flex items-center space-x-3 rounded-lg border-2 p-4 transition-all",
                                campaignData.budgetType === option.id
                                  ? "border-primary bg-primary/5"
                                  : "border-border"
                              )}
                            >
                              <RadioGroupItem value={option.id} id={option.id} />
                              <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                                <p className="font-medium">{option.label}</p>
                                <p className="text-sm text-muted-foreground">{option.description}</p>
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="budget">
                            {campaignData.budgetType === "daily" ? "Günlük" : "Toplam"} Bütçe (₺) *
                          </Label>
                          <Input
                            id="budget"
                            type="number"
                            placeholder="Örn: 150"
                            value={campaignData.budget}
                            onChange={(e) => updateCampaignData("budget", e.target.value)}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="duration">Kampanya Süresi (Gün)</Label>
                          <Input
                            id="duration"
                            type="number"
                            placeholder="Örn: 7"
                            value={campaignData.duration}
                            onChange={(e) => updateCampaignData("duration", e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="rounded-lg bg-muted p-4">
                        <div className="flex items-start gap-3">
                          <IconCurrencyDollar className="h-5 w-5 text-primary" />
                          <div className="flex-1">
                            <p className="font-medium">Tahmini Maliyet</p>
                            <p className="text-2xl font-bold text-primary">
                              ₺{campaignData.budget && campaignData.duration
                                ? (parseFloat(campaignData.budget) * (campaignData.budgetType === "daily" ? parseFloat(campaignData.duration) : 1)).toLocaleString()
                                : "0"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {campaignData.duration} gün boyunca
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Ad Content */}
                  {currentStep === 4 && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="ad-content">Reklam Metni *</Label>
                        <Textarea
                          id="ad-content"
                          placeholder="Reklamınızın metnini yazın..."
                          rows={6}
                          value={campaignData.adContent}
                          onChange={(e) => updateCampaignData("adContent", e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          {campaignData.adContent.length} / 500 karakter
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="target-url">Hedef URL</Label>
                        <Input
                          id="target-url"
                          type="url"
                          placeholder="https://example.com"
                          value={campaignData.targetUrl}
                          onChange={(e) => updateCampaignData("targetUrl", e.target.value)}
                        />
                      </div>

                      <Button variant="outline" className="w-full">
                        <IconWand className="mr-2 h-4 w-4" />
                        AI ile Metin Oluştur
                      </Button>
                    </div>
                  )}

                  {/* Step 5: Preview */}
                  {currentStep === 5 && (
                    <div className="space-y-6">
                      <div className="rounded-lg border-2 border-dashed border-primary/50 bg-primary/5 p-6">
                        <div className="space-y-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Kampanya Adı</p>
                            <p className="text-lg font-bold">{campaignData.name}</p>
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            <div>
                              <p className="text-sm text-muted-foreground">Hedef</p>
                              <p className="font-medium capitalize">{campaignData.objective}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Format</p>
                              <p className="font-medium capitalize">{campaignData.format}</p>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground">Platformlar</p>
                            <div className="mt-1 flex flex-wrap gap-2">
                              {campaignData.platforms.map(p => (
                                <Badge key={p} variant="secondary">{p}</Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground">Hedef Kitle</p>
                            <div className="mt-1 flex flex-wrap gap-2">
                              {campaignData.targetAudience.map(a => (
                                <Badge key={a} variant="secondary">{a}</Badge>
                              ))}
                            </div>
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            <div>
                              <p className="text-sm text-muted-foreground">Bütçe</p>
                              <p className="font-medium">
                                ₺{campaignData.budget} ({campaignData.budgetType === "daily" ? "Günlük" : "Toplam"})
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Süre</p>
                              <p className="font-medium">{campaignData.duration} gün</p>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground">Reklam Metni</p>
                            <p className="mt-1 rounded-lg bg-background p-3 text-sm">
                              {campaignData.adContent}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-lg bg-green-500/10 p-4">
                        <div className="flex items-start gap-3">
                          <IconCheck className="h-5 w-5 text-green-500" />
                          <div>
                            <p className="font-medium text-green-500">Kampanya Hazır!</p>
                            <p className="text-sm text-muted-foreground">
                              Tüm bilgiler tamamlandı. Kampanyanızı başlatabilirsiniz.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Navigation Buttons */}
              <div className="mt-6 flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 0}
                >
                  <IconArrowLeft className="mr-2 h-4 w-4" />
                  Geri
                </Button>

                {currentStep === steps.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    size="lg"
                  >
                    {isSubmitting ? "Oluşturuluyor..." : "Kampanyayı Başlat"}
                    <IconRocket className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    disabled={!canProceed()}
                    size="lg"
                  >
                    Devam Et
                    <IconArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* AI Suggestions Sidebar */}
        {showAISuggestions && currentSuggestion && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <IconSparkles className="h-5 w-5 text-primary" />
                  AI Önerileri
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-primary/5 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <IconBulb className="h-4 w-4 text-primary" />
                    <p className="font-semibold text-sm">{currentSuggestion.title}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {currentSuggestion.suggestion}
                  </p>
                  <Badge
                    variant={currentSuggestion.impact === "high" ? "default" : "secondary"}
                    className="mt-3 text-xs"
                  >
                    {currentSuggestion.impact === "high" ? "Yüksek Etki" : "Orta Etki"}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="font-medium">💡 İpuçları:</p>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>• Video reklamlar daha fazla etkileşim alır</li>
                    <li>• 25-34 yaş grubu en yüksek dönüşüm oranına sahip</li>
                    <li>• Günlük bütçe ile daha iyi kontrol sağlarsınız</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  )
}

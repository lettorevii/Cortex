"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { IconArrowRight, IconArrowLeft, IconCheck, IconSparkles } from "@tabler/icons-react"
import { cn } from "@/lib/utils"

const categories = [
  "Moda & Giyim",
  "Yiyecek & İçecek",
  "Teknoloji",
  "Güzellik & Kozmetik",
  "Sağlık & Fitness",
  "Ev & Yaşam",
  "Eğitim",
  "Seyahat & Turizm"
]

const followerRanges = [
  "1K - 5K",
  "5K - 10K",
  "10K - 25K",
  "25K - 50K",
  "50K - 100K",
  "100K+"
]

const budgetRanges = [
  "500₺ - 2.000₺",
  "2.000₺ - 5.000₺",
  "5.000₺ - 10.000₺",
  "10.000₺ - 25.000₺",
  "25.000₺ - 50.000₺",
  "50.000₺+"
]

const targetAudiences = [
  "18-24 Yaş",
  "25-34 Yaş",
  "35-44 Yaş",
  "45-54 Yaş",
  "55+ Yaş",
  "Karma"
]

const contentTypes = [
  "Ürün Tanıtımı",
  "Eğitici İçerik",
  "Eğlence",
  "Hikaye Anlatımı",
  "Kullanıcı İçeriği",
  "Karma"
]

const postingFrequencies = [
  "Günde 1-2",
  "Günde 3-5",
  "Haftada 3-5",
  "Haftada 1-2",
  "Ayda birkaç kez"
]

const businessGoals = [
  "Marka Bilinirliği",
  "Satış Artışı",
  "Topluluk Oluşturma",
  "Müşteri Etkileşimi",
  "Web Trafiği",
  "Uygulama İndirmeleri"
]

interface Question {
  id: string
  title: string
  description: string
  type: "select" | "multiselect" | "input" | "textarea"
  options?: string[]
  placeholder?: string
}

const questions: Question[] = [
  {
    id: "category",
    title: "İşletmeniz hangi kategoride faaliyet gösteriyor?",
    description: "Rakip analizini doğru yapabilmemiz için sektörünüzü seçin",
    type: "select",
    options: categories
  },
  {
    id: "followers",
    title: "Instagram hesabınızın takipçi sayısı nedir?",
    description: "Mevcut takipçi aralığınızı seçin",
    type: "select",
    options: followerRanges
  },
  {
    id: "budget",
    title: "Aylık reklam bütçeniz ne kadar?",
    description: "Planlanan veya mevcut aylık reklam bütçenizi belirtin",
    type: "select",
    options: budgetRanges
  },
  {
    id: "audience",
    title: "Hedef kitleniz hangi yaş grubunda?",
    description: "Ürün/hizmetinizin hedef kitlesini seçin",
    type: "select",
    options: targetAudiences
  },
  {
    id: "goals",
    title: "Birincil iş hedefiniz nedir?",
    description: "Sosyal medya stratejinizdeki ana hedefinizi seçin",
    type: "select",
    options: businessGoals
  },
  {
    id: "content",
    title: "Hangi tür içerikler üretiyorsunuz?",
    description: "Paylaştığınız içerik türünü belirtin",
    type: "select",
    options: contentTypes
  },
  {
    id: "frequency",
    title: "Ne sıklıkla içerik paylaşıyorsunuz?",
    description: "Ortalama paylaşım sıklığınızı seçin",
    type: "select",
    options: postingFrequencies
  }
]

export function CompetitorAnalysisFlow() {
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [analysisId, setAnalysisId] = useState<number | null>(null)

  const currentQuestion = questions[currentStep]
  const isLastQuestion = currentStep === questions.length - 1

  const handleAnswer = (value: string) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }))
  }

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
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

    const payload = {
      business_category: answers.category,
      instagram_followers: answers.followers,
      ad_budget: answers.budget,
      target_audience: answers.audience,
      business_goals: answers.goals,
      content_type: answers.content,
      posting_frequency: answers.frequency,
      competitor_input_method: "manual",
      competitors: ["Rakip 1", "Rakip 2", "Rakip 3"],
      product_description: null
    }

    try {
      const response = await fetch("/api/social-ad/competitor-analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        throw new Error("Failed to submit analysis")
      }

      const result = await response.json()

      // Set completion state
      setAnalysisId(result.id)
      setIsComplete(true)

      // Redirect to results page after a short delay
      setTimeout(() => {
        window.location.href = `/social-ad/competitor-analysis/results?id=${result.id}`
      }, 2000)
    } catch (error) {
      console.error("Error submitting analysis:", error)
      alert("Bir hata oluştu. Lütfen tekrar deneyin.")
      setIsSubmitting(false)
    }
  }

  const canProceed = () => {
    const hasAnswer = answers[currentQuestion.id]
    return !!hasAnswer
  }

  if (isComplete) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex min-h-[600px] items-center justify-center"
      >
        <Card className="max-w-md p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10"
          >
            <IconCheck className="h-10 w-10 text-green-500" />
          </motion.div>
          <h2 className="mb-2 text-2xl font-bold">Analiz Başlatıldı!</h2>
          <p className="mb-6 text-muted-foreground">
            Rakip analiziniz oluşturuluyor. Sonuçlar hazır olduğunda size bildirim göndereceğiz.
          </p>
          <Button onClick={() => window.location.href = "/social-ad/dashboard"}>
            Dashboard'a Dön
          </Button>
        </Card>
      </motion.div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl py-8">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">Adım {currentStep + 1} / {questions.length}</span>
          <span className="text-muted-foreground">{Math.round(((currentStep + 1) / questions.length) * 100)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-secondary">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="p-8">
            <div className="mb-8">
              <h2 className="mb-2 text-2xl font-bold">{currentQuestion.title}</h2>
              <p className="text-muted-foreground">{currentQuestion.description}</p>
            </div>

            {currentQuestion.type === "select" && (
              <RadioGroup
                value={answers[currentQuestion.id]}
                onValueChange={handleAnswer}
                className="space-y-3"
              >
                {currentQuestion.options?.map((option) => (
                  <motion.div
                    key={option}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Label
                      htmlFor={option}
                      className={cn(
                        "flex cursor-pointer items-center space-x-3 rounded-lg border-2 p-4 transition-all hover:bg-accent",
                        answers[currentQuestion.id] === option
                          ? "border-primary bg-primary/5"
                          : "border-border"
                      )}
                    >
                      <RadioGroupItem value={option} id={option} />
                      <span className="flex-1 font-medium">{option}</span>
                      {answers[currentQuestion.id] === option && (
                        <IconCheck className="h-5 w-5 text-primary" />
                      )}
                    </Label>
                  </motion.div>
                ))}
              </RadioGroup>
            )}
          </Card>

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              <IconArrowLeft className="mr-2 h-4 w-4" />
              Geri
            </Button>

            {isLastQuestion ? (
              <Button
                onClick={handleSubmit}
                disabled={!canProceed() || isSubmitting}
              >
                {isSubmitting ? "Gönderiliyor..." : "Analizi Başlat"}
                <IconSparkles className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
              >
                Devam Et
                <IconArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

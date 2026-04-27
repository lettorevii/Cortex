"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { IconArrowLeft, IconChevronDown, IconChevronUp, IconReportAnalytics } from "@tabler/icons-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Loader2, CheckCircle2 } from "lucide-react"

import motorData from "@/app/industrial/dashboard/data.json"

// Türkiye saatine göre tarih formatla
function formatToTurkeyTime(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }

  const formatter = new Intl.DateTimeFormat('tr-TR', options)
  const parts = formatter.formatToParts(date)

  const year = parts.find(p => p.type === 'year')?.value
  const month = parts.find(p => p.type === 'month')?.value
  const day = parts.find(p => p.type === 'day')?.value
  const hour = parts.find(p => p.type === 'hour')?.value
  const minute = parts.find(p => p.type === 'minute')?.value
  const second = parts.find(p => p.type === 'second')?.value

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

export default function MotorDetailPage() {
  const params = useParams()
  const router = useRouter()
  const motorId = params.id as string

  const [currentData, setCurrentData] = useState(() => {
    // Motor 3 için anomali verileri, diğerleri için Motor 1 verileri
    let filteredData
    if (motorId === 'MTR-003') {
      // Motor 3 için sadece anomali olan verileri al
      filteredData = motorData.filter(item => item.anomaly_label === 1)
    } else {
      // Diğer motorlar için Motor 1 verilerini kullan
      filteredData = motorData.filter(item => item.motor_id === 'MTR-001')
    }

    return filteredData[0] || motorData[0]
  })
  const [dataIndex, setDataIndex] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)
  const [showErrorDialog, setShowErrorDialog] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState("")

  useEffect(() => {
    // Motor 3 için anomali verileri, diğerleri için Motor 1 verileri
    let motorSpecificData
    if (motorId === 'MTR-003') {
      motorSpecificData = motorData.filter(item => item.anomaly_label === 1)
    } else {
      motorSpecificData = motorData.filter(item => item.motor_id === 'MTR-001')
    }

    // Her saniyede bir veriyi güncelle
    const interval = setInterval(() => {
      setDataIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % motorSpecificData.length
        const nextData = motorSpecificData[nextIndex]

        setCurrentData({
          ...nextData,
          motor_id: motorId, // Motor ID'yi güncelle
          timestamp: formatToTurkeyTime(new Date())
        })

        return nextIndex
      })
    }, 1000) // 1 saniye

    return () => clearInterval(interval)
  }, [motorId])

  // CSV'deki tüm alanları göster
  const dataFields = [
    { key: 'timestamp', label: 'Zaman Damgası', unit: '' },
    { key: 'motor_id', label: 'Motor ID', unit: '' },
    { key: 'ambient_temp_c', label: 'Ortam Sıcaklığı', unit: '°C' },
    { key: 'load_pct', label: 'Yük Yüzdesi', unit: '%' },
    { key: 'rpm', label: 'RPM', unit: '' },
    { key: 'stator_voltage_v', label: 'Stator Voltajı', unit: 'V' },
    { key: 'stator_current_a', label: 'Stator Akımı', unit: 'A' },
    { key: 'active_power_kw', label: 'Aktif Güç', unit: 'kW' },
    { key: 'power_factor', label: 'Güç Faktörü', unit: '' },
    { key: 'efficiency_est', label: 'Verimlilik', unit: '' },
    { key: 'winding_temp_c', label: 'Sargı Sıcaklığı', unit: '°C' },
    { key: 'bearing_temp_c', label: 'Yatak Sıcaklığı', unit: '°C' },
    { key: 'vibration_rms_mm_s', label: 'Titreşim RMS', unit: 'mm/s' },
    { key: 'vibration_peak_g', label: 'Titreşim Tepe', unit: 'g' },
    { key: 'start_stop_event', label: 'Başlat/Durdur', unit: '' },
    { key: 'cumulative_run_hours', label: 'Toplam Çalışma Saati', unit: 'h' },
    { key: 'health_score', label: 'Sağlık Skoru', unit: '%' },
    { key: 'anomaly_label', label: 'Anomali Durumu', unit: '' },
    { key: 'degradation_stage', label: 'Bozulma Aşaması', unit: '' },
    { key: 'fault_type', label: 'Hata Tipi', unit: '' },
    { key: 'fault_severity', label: 'Hata Şiddeti', unit: '' },
    { key: 'failure_within_168h', label: '168h İçinde Arıza', unit: '' },
    { key: 'temp_delta_c', label: 'Sıcaklık Farkı', unit: '°C' },
    { key: 'bearing_winding_delta_c', label: 'Yatak-Sargı Farkı', unit: '°C' },
    { key: 'current_per_load', label: 'Yük Başına Akım', unit: '' },
    { key: 'power_per_current', label: 'Akım Başına Güç', unit: '' },
    { key: 'vibration_rms_roll_mean_12', label: 'Titreşim Ort. (12)', unit: 'mm/s' },
    { key: 'bearing_temp_roll_mean_12', label: 'Yatak Sıc. Ort. (12)', unit: '°C' },
    { key: 'current_roll_mean_12', label: 'Akım Ort. (12)', unit: 'A' },
    { key: 'vibration_rms_diff_1', label: 'Titreşim Fark (1)', unit: 'mm/s' },
    { key: 'bearing_temp_diff_1', label: 'Yatak Sıc. Fark (1)', unit: '°C' },
    { key: 'current_diff_1', label: 'Akım Fark (1)', unit: 'A' },
  ]

  // İlk 2 sıra (8 kart)
  const visibleFields = showAll ? dataFields : dataFields.slice(0, 8)

  const simulateProgress = () => {
    const steps = [
      { progress: 15, message: "Motor verileri okunuyor..." },
      { progress: 30, message: "Veriler analiz ediliyor..." },
      { progress: 50, message: "AI modeli çalıştırılıyor..." },
      { progress: 70, message: "Ömür tahmini hesaplanıyor..." },
      { progress: 85, message: "Rapor oluşturuluyor..." },
      { progress: 95, message: "Son kontroller yapılıyor..." }
    ]

    let currentStepIndex = 0
    const interval = setInterval(() => {
      if (currentStepIndex < steps.length) {
        setProgress(steps[currentStepIndex].progress)
        setCurrentStep(steps[currentStepIndex].message)
        currentStepIndex++
      } else {
        clearInterval(interval)
      }
    }, 2000) // Her 2 saniyede bir adım

    return interval
  }

  const handleLifetimePrediction = async () => {
    setShowConfirmDialog(false)
    setIsGeneratingReport(true)
    setProgress(0)
    setCurrentStep("Başlatılıyor...")

    const progressInterval = simulateProgress()

    try {
      const response = await fetch('http://localhost:8000/api/lifetime-prediction/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          motor_id: motorId,
          motor_name: `Motor ${motorId}`,
          motor_data: currentData
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Rapor oluşturulamadı')
      }

      const result = await response.json()
      console.log('Rapor oluşturuldu:', result)

      clearInterval(progressInterval)
      setProgress(100)
      setCurrentStep("Tamamlandı!")

      setTimeout(() => {
        setShowSuccessDialog(true)
      }, 500)
    } catch (error) {
      console.error('Rapor oluşturma hatası:', error)
      clearInterval(progressInterval)
      setErrorMessage(error instanceof Error ? error.message : 'Rapor oluşturulurken bir hata oluştu.')
      setShowErrorDialog(true)
    } finally {
      setTimeout(() => {
        setIsGeneratingReport(false)
      }, 500)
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
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
              {/* Header */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => router.push('/industrial/dashboard')}
                  >
                    <IconArrowLeft className="size-4" />
                  </Button>
                  <div>
                    <h1 className="text-2xl font-bold">{motorId} Detayları</h1>
                    <p className="text-muted-foreground text-sm">
                      Gerçek zamanlı motor parametreleri
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowConfirmDialog(true)}
                  disabled={isGeneratingReport}
                  className="gap-2"
                >
                  <IconReportAnalytics className="size-4" />
                  {isGeneratingReport ? 'Rapor Oluşturuluyor...' : 'Ömür Tahmini Raporu'}
                </Button>
              </div>

              {/* Motor Parametreleri Grid - İlk 2 Sıra */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleFields.map((field) => {
                  const value = currentData[field.key as keyof typeof currentData]
                  let displayValue: string | number = value ?? 'N/A'

                  // Değer formatlaması
                  if (value !== null && value !== undefined) {
                    if (typeof value === 'number') {
                      if (field.key.includes('temp') || field.key.includes('current') || field.key.includes('vibration')) {
                        displayValue = value.toFixed(2)
                      } else if (field.key === 'power_factor' || field.key === 'efficiency_est') {
                        displayValue = value.toFixed(4)
                      } else {
                        displayValue = value.toFixed(2)
                      }
                    } else if (field.key === 'anomaly_label') {
                      displayValue = Number(value) === 0 ? 'Normal' : 'Anomali'
                    } else if (field.key === 'start_stop_event') {
                      displayValue = Number(value) === 0 ? 'Çalışıyor' : 'Durdu'
                    } else if (field.key === 'failure_within_168h') {
                      displayValue = Number(value) === 0 ? 'Hayır' : 'Evet'
                    }
                  }

                  return (
                    <Card key={field.key} className="relative overflow-hidden">
                      <CardHeader className="pb-2">
                        <CardDescription className="text-xs">
                          {field.label}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-bold">
                            {displayValue}
                          </span>
                          {field.unit && displayValue !== 'N/A' && (
                            <span className="text-muted-foreground text-sm">
                              {field.unit}
                            </span>
                          )}
                        </div>
                      </CardContent>
                      {/* Animasyon efekti */}
                      <div className="absolute inset-0 bg-primary/5 animate-pulse pointer-events-none"
                           style={{ animationDuration: '1s' }} />
                    </Card>
                  )
                })}
              </div>

              {/* Motor Durum Özeti */}
              <Card>
                <CardHeader>
                  <CardTitle>Motor Durumu</CardTitle>
                  <CardDescription>
                    Anlık durum özeti
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Genel Durum</span>
                    <span className={`text-sm font-medium ${
                      currentData.anomaly_label === 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {currentData.anomaly_label === 0 ? '✓ Normal Çalışıyor' : '⚠ Anomali Tespit Edildi'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Sağlık Skoru</span>
                    <span className="text-sm font-medium">
                      {currentData.health_score ? currentData.health_score.toFixed(1) : 'N/A'}%
                    </span>
                  </div>
                  {currentData.fault_type && currentData.fault_type !== 'none' && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Tespit Edilen Hata</span>
                      <span className="text-sm font-medium text-orange-600 dark:text-orange-400">
                        {currentData.fault_type}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-sm text-muted-foreground">Son Güncelleme</span>
                    <span className="text-sm font-medium">
                      {currentData.timestamp || 'N/A'}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Tümünü Gör Butonu */}
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setShowAll(!showAll)}
                  className="w-full md:w-auto"
                >
                  {showAll ? (
                    <>
                      <IconChevronUp className="size-4 mr-2" />
                      Daha Az Göster
                    </>
                  ) : (
                    <>
                      <IconChevronDown className="size-4 mr-2" />
                      Tümünü Gör ({dataFields.length - 8} parametre daha)
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Onay Dialogu */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ömür Tahmini Raporu Oluştur</DialogTitle>
              <DialogDescription>
                {motorId} için ömür tahmini raporu oluşturmak istediğinizden emin misiniz?
                Bu işlem birkaç dakika sürebilir.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
                İptal
              </Button>
              <Button onClick={handleLifetimePrediction}>
                Oluştur
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Yükleniyor Dialogu */}
        <Dialog open={isGeneratingReport} onOpenChange={() => {}}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Ömür Tahmini Raporu Oluşturuluyor</DialogTitle>
              <DialogDescription>
                Lütfen bekleyin, bu işlem birkaç dakika sürebilir...
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{currentStep}</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>

              {/* Status Card */}
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {progress < 100 ? (
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {progress < 15 && "Başlatılıyor..."}
                          {progress >= 15 && progress < 30 && "Motor verileri okunuyor"}
                          {progress >= 30 && progress < 50 && "Veriler analiz ediliyor"}
                          {progress >= 50 && progress < 70 && "AI modeli çalıştırılıyor"}
                          {progress >= 70 && progress < 85 && "Ömür tahmini hesaplanıyor"}
                          {progress >= 85 && progress < 95 && "Rapor oluşturuluyor"}
                          {progress >= 95 && progress < 100 && "Son kontroller yapılıyor"}
                          {progress === 100 && "Tamamlandı!"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {progress < 30 && "Sensör verilerinden parametreler çıkarılıyor"}
                          {progress >= 30 && progress < 50 && "Anomali tespiti ve trend analizi"}
                          {progress >= 50 && progress < 70 && "Yapay zeka modeli tahmin yapıyor"}
                          {progress >= 70 && progress < 85 && "Kalan ömür ve risk faktörleri belirleniyor"}
                          {progress >= 85 && progress < 100 && "Detaylı rapor hazırlanıyor"}
                          {progress === 100 && "Rapor başarıyla oluşturuldu"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Motor Info */}
              <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                <span>Motor: {motorId}</span>
                <span>Sağlık Skoru: {currentData.health_score?.toFixed(1)}%</span>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Başarı Dialogu */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rapor Oluşturuldu</DialogTitle>
              <DialogDescription>
                Ömür tahmini raporu başarıyla oluşturuldu! Raporlar sayfasından görüntüleyebilirsiniz.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSuccessDialog(false)}>
                Kapat
              </Button>
              <Button onClick={() => router.push('/industrial/reports')}>
                Raporlara Git
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Hata Dialogu */}
        <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hata Oluştu</DialogTitle>
              <DialogDescription>
                {errorMessage}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => setShowErrorDialog(false)}>
                Tamam
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}

"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle2, Activity, TrendingUp, AlertTriangle, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { useRouter } from "next/navigation"

export default function AnomalyPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [creatingReport, setCreatingReport] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false)
  const [emergencyCallId, setEmergencyCallId] = useState<number | null>(null)
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState("")
  const [formData, setFormData] = useState({
    load_pct: "",
    stator_current_a: "",
    winding_temp_c: "",
    bearing_temp_c: "",
    vibration_rms_mm_s: ""
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const createEmergencyCall = async (anomalyResult: any) => {
    try {
      const response = await fetch("http://localhost:8000/api/emergency/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          motor_id: "MOTOR-001",
          motor_name: "Ana Üretim Motoru #1",
          anomaly_data: {
            ...formData,
            ...anomalyResult,
            timestamp: new Date().toISOString()
          }
        }),
      })

      const data = await response.json()
      if (data.id) {
        setEmergencyCallId(data.id)
        setShowEmergencyDialog(true)
      }
    } catch (error) {
      console.error("Acil çağrı oluşturma hatası:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        load_pct: parseFloat(formData.load_pct),
        rpm: 1480,
        stator_current_a: parseFloat(formData.stator_current_a),
        active_power_kw: 25,
        power_factor: 0.85,
        efficiency_est: 0.90,
        winding_temp_c: parseFloat(formData.winding_temp_c),
        bearing_temp_c: parseFloat(formData.bearing_temp_c),
        vibration_rms_mm_s: parseFloat(formData.vibration_rms_mm_s),
        vibration_peak_g: 2.5,
        health_score: 95,
        temp_delta_c: parseFloat(formData.winding_temp_c) - 25,
        bearing_winding_delta_c: parseFloat(formData.winding_temp_c) - parseFloat(formData.bearing_temp_c),
        current_per_load: parseFloat(formData.stator_current_a) / parseFloat(formData.load_pct),
        power_per_current: 25 / parseFloat(formData.stator_current_a),
        vibration_rms_roll_mean_12: parseFloat(formData.vibration_rms_mm_s),
        bearing_temp_roll_mean_12: parseFloat(formData.bearing_temp_c),
        current_roll_mean_12: parseFloat(formData.stator_current_a),
        vibration_rms_diff_1: 0,
        bearing_temp_diff_1: 0,
        current_diff_1: 0
      }

      const response = await fetch("http://localhost:8000/api/anomaly/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      setResult(data)

      // Anomali tespit edildiyse acil çağrı oluştur
      if (data.status === "anomali") {
        await createEmergencyCall(data)
      }
    } catch (error) {
      console.error("Hata:", error)
      setResult({ error: "Bağlantı hatası" })
    } finally {
      setLoading(false)
    }
  }

  const simulateReportProgress = () => {
    const steps = [
      { progress: 15, message: "Anomali verileri okunuyor..." },
      { progress: 30, message: "Motor parametreleri analiz ediliyor..." },
      { progress: 50, message: "AI arıza teşhisi yapılıyor..." },
      { progress: 70, message: "Kritik parametreler değerlendiriliyor..." },
      { progress: 85, message: "Arıza raporu oluşturuluyor..." },
      { progress: 95, message: "Rapor kaydediliyor..." }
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
    }, 1500)

    return interval
  }

  const handleViewReport = async () => {
    if (!emergencyCallId) return

    setCreatingReport(true)
    setProgress(0)
    setCurrentStep("Başlatılıyor...")

    const progressInterval = simulateReportProgress()

    try {
      let aiDiagnosis = "Rapor oluşturuluyor...";

      // AI diagnosis oluşturmayı dene
      try {
        const diagnosisResponse = await fetch("http://localhost:8000/api/ai-diagnosis/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            motor_data: {
              load_pct: formData.load_pct,
              stator_current_a: formData.stator_current_a,
              winding_temp_c: formData.winding_temp_c,
              bearing_temp_c: formData.bearing_temp_c,
              vibration_rms_mm_s: formData.vibration_rms_mm_s,
              anomaly_score: result.anomaly_score,
              confidence: (result.confidence * 100).toFixed(2),
              status: result.status
            }
          }),
        })

        const diagnosisData = await diagnosisResponse.json()

        if (diagnosisData.success && diagnosisData.diagnosis) {
          aiDiagnosis = diagnosisData.diagnosis
        } else {
          console.warn("AI diagnosis başarısız, varsayılan rapor kullanılıyor")
          aiDiagnosis = generateDefaultReport()
        }
      } catch (diagError) {
        console.error("AI diagnosis hatası:", diagError)
        aiDiagnosis = generateDefaultReport()
      }

      // Rapor oluştur
      const reportResponse = await fetch("http://localhost:8000/api/reports/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emergency_call_id: emergencyCallId,
          ai_diagnosis: aiDiagnosis
        }),
      })

      const reportData = await reportResponse.json()

      clearInterval(progressInterval)
      setProgress(100)
      setCurrentStep("Tamamlandı!")

      if (reportData.success) {
        setTimeout(() => {
          router.push(`/industrial/reports?call_id=${emergencyCallId}`)
        }, 500)
      } else {
        console.error("Rapor oluşturma hatası:", reportData)
        alert("Rapor oluşturulamadı. Lütfen konsolu kontrol edin.")
      }
    } catch (error) {
      console.error("Rapor oluşturma hatası:", error)
      clearInterval(progressInterval)
      alert("Bir hata oluştu. Lütfen konsolu kontrol edin.")
    } finally {
      setTimeout(() => {
        setCreatingReport(false)
      }, 500)
    }
  }

  const generateDefaultReport = () => {
    return `# MOTOR ARIZA RAPORU

## 1. DURUM ÖZETİ
Motor parametrelerinde kritik seviyede anormallik tespit edilmiştir. Özellikle sargı sıcaklığı (${formData.winding_temp_c}°C) ve titreşim değerleri (${formData.vibration_rms_mm_s} mm/s) normal çalışma aralığının dışındadır.

## 2. TESPİT EDİLEN SORUNLAR
- **Yüksek Sargı Sıcaklığı**: ${formData.winding_temp_c}°C (Normal: 60-80°C)
- **Anormal Titreşim**: ${formData.vibration_rms_mm_s} mm/s (Normal: <1.5 mm/s)
- **Yük Dengesizliği**: ${formData.load_pct}% yük altında çalışıyor
- **Stator Akımı**: ${formData.stator_current_a} A
- **Anomali Skoru**: ${result.anomaly_score?.toFixed(4)} (Yüksek risk)

## 3. OLASI ARIZALAR
1. **Rulman Arızası**: Yüksek titreşim değerleri rulman aşınmasına işaret ediyor
2. **Sargı İzolasyon Sorunu**: Aşırı ısınma sargı izolasyonunda bozulmaya neden olabilir
3. **Dengesizlik**: Rotor dengesizliği veya hizalama problemi
4. **Soğutma Sistemi Yetersizliği**: Yüksek sıcaklık soğutma sistemi arızasını gösteriyor

## 4. ACİLİYET SEVİYESİ
**KRİTİK** - Acil müdahale gerekiyor. Motor durdurulmalı ve inceleme yapılmalıdır.

## 5. ÖNERİLEN AKSIYONLAR
1. Motoru derhal durdurun ve soğumasını bekleyin
2. Rulmanları kontrol edin ve gerekirse değiştirin
3. Sargı direncini ve izolasyonunu test edin
4. Rotor dengesini kontrol edin
5. Soğutma sistemi fanını ve havalandırma kanallarını temizleyin
6. Titreşim analizi yapın
7. Termal kamera ile sıcaklık dağılımını inceleyin

## 6. TAHMİNİ MÜDAHALE SÜRESİ
- Acil kontrol ve teşhis: 2-4 saat
- Rulman değişimi: 4-6 saat
- Sargı tamiri (gerekirse): 1-2 gün
- Toplam tahmini süre: 1-3 gün

**Not**: Bu rapor otomatik olarak oluşturulmuştur. Detaylı analiz için uzman incelemesi önerilir.`
  }

  const fillExample = (type: 'anomaly' | 'normal') => {
    if (type === 'anomaly') {
      setFormData({
        load_pct: "83.14",
        stator_current_a: "57.83",
        winding_temp_c: "110.11",
        bearing_temp_c: "60.02",
        vibration_rms_mm_s: "1.69"
      })
    } else {
      setFormData({
        load_pct: "57.10",
        stator_current_a: "44.54",
        winding_temp_c: "64.61",
        bearing_temp_c: "47.74",
        vibration_rms_mm_s: "1.36"
      })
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
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Durum</CardTitle>
                      {result?.status === "anomali" ? (
                        <AlertCircle className="h-4 w-4 text-red-500" />
                      ) : result?.status === "normal" ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <Activity className="h-4 w-4 text-muted-foreground" />
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {result?.status === "anomali" ? "Anomali" :
                         result?.status === "normal" ? "Normal" :
                         "Beklemede"}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {result ? "Analiz tamamlandı" : "Veri girişi bekleniyor"}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Anomali Skoru</CardTitle>
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {result?.anomaly_score ? result.anomaly_score.toFixed(4) : "-"}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Yüksek değer anomali gösterir
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Güven Oranı</CardTitle>
                      <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {result?.confidence ? `%${(result.confidence * 100).toFixed(2)}` : "-"}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Model güvenilirliği
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Anomali Değeri</CardTitle>
                      <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {result?.anomaly !== undefined ? result.anomaly : "-"}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        0: Normal, 1: Anomali
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="md:col-span-2">
                    <CardHeader>
                      <CardTitle>Motor Parametreleri</CardTitle>
                      <CardDescription>
                        Anomali tespiti için motor verilerini girin
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="load_pct">Yük Yüzdesi (%)</Label>
                            <Input
                              id="load_pct"
                              name="load_pct"
                              type="number"
                              step="0.01"
                              placeholder="50.5"
                              value={formData.load_pct}
                              onChange={handleInputChange}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="stator_current_a">Stator Akımı (A)</Label>
                            <Input
                              id="stator_current_a"
                              name="stator_current_a"
                              type="number"
                              step="0.01"
                              placeholder="45.5"
                              value={formData.stator_current_a}
                              onChange={handleInputChange}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="winding_temp_c">Sargı Sıcaklığı (°C)</Label>
                            <Input
                              id="winding_temp_c"
                              name="winding_temp_c"
                              type="number"
                              step="0.01"
                              placeholder="65.0"
                              value={formData.winding_temp_c}
                              onChange={handleInputChange}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="bearing_temp_c">Rulman Sıcaklığı (°C)</Label>
                            <Input
                              id="bearing_temp_c"
                              name="bearing_temp_c"
                              type="number"
                              step="0.01"
                              placeholder="48.0"
                              value={formData.bearing_temp_c}
                              onChange={handleInputChange}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="vibration_rms_mm_s">Titreşim RMS (mm/s)</Label>
                            <Input
                              id="vibration_rms_mm_s"
                              name="vibration_rms_mm_s"
                              type="number"
                              step="0.01"
                              placeholder="1.5"
                              value={formData.vibration_rms_mm_s}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                          {loading ? "Analiz Ediliyor..." : "Anomali Tespiti Yap"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Örnek Değerler</CardTitle>
                      <CardDescription>
                        Test için hazır değerler
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <Button
                          type="button"
                          variant="destructive"
                          className="w-full"
                          onClick={() => fillExample('anomaly')}
                        >
                          Anomali Örneği Yükle
                        </Button>
                        <div className="text-xs text-muted-foreground space-y-1 p-3 bg-red-50 rounded-md border border-red-200">
                          <div className="flex justify-between">
                            <span>Yük:</span>
                            <span className="font-medium">83.14%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Akım:</span>
                            <span className="font-medium">57.83 A</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Sargı:</span>
                            <span className="font-medium">110.11°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Rulman:</span>
                            <span className="font-medium">60.02°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Titreşim:</span>
                            <span className="font-medium">1.69 mm/s</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full border-green-200 hover:bg-green-50"
                          onClick={() => fillExample('normal')}
                        >
                          Normal Örnek Yükle
                        </Button>
                        <div className="text-xs text-muted-foreground space-y-1 p-3 bg-green-50 rounded-md border border-green-200">
                          <div className="flex justify-between">
                            <span>Yük:</span>
                            <span className="font-medium">57.10%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Akım:</span>
                            <span className="font-medium">44.54 A</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Sargı:</span>
                            <span className="font-medium">64.61°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Rulman:</span>
                            <span className="font-medium">47.74°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Titreşim:</span>
                            <span className="font-medium">1.36 mm/s</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>

      {/* Emergency Call Dialog */}
      <Dialog open={showEmergencyDialog} onOpenChange={setShowEmergencyDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Acil Çağrı Oluşturuldu
            </DialogTitle>
            <DialogDescription>
              Motor anomalisi tespit edildi ve acil çağrı sistemi aktif edildi.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ekipman:</span>
                <span className="font-medium">Ana Üretim Motoru #1</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Motor ID:</span>
                <span className="font-medium">MOTOR-001</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Anomali Skoru:</span>
                <span className="font-medium text-red-600">
                  {result?.anomaly_score?.toFixed(4)}
                </span>
              </div>
            </div>
            <div className="rounded-lg bg-red-50 p-4 border border-red-200">
              <p className="text-sm text-red-800">
                Yüksek sıcaklık ve anormal titreşim değerleri tespit edildi.
                Acil müdahale gerekebilir.
              </p>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setShowEmergencyDialog(false)}
              disabled={creatingReport}
            >
              Kapat
            </Button>
            <Button
              onClick={handleViewReport}
              className="bg-red-600 hover:bg-red-700"
              disabled={creatingReport}
            >
              {creatingReport ? "Rapor Oluşturuluyor..." : "Raporu Görüntüle"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Progress Dialog */}
      <Dialog open={creatingReport} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Arıza Raporu Oluşturuluyor</DialogTitle>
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
                        {progress >= 15 && progress < 30 && "Anomali verileri okunuyor"}
                        {progress >= 30 && progress < 50 && "Motor parametreleri analiz ediliyor"}
                        {progress >= 50 && progress < 70 && "AI arıza teşhisi yapılıyor"}
                        {progress >= 70 && progress < 85 && "Kritik parametreler değerlendiriliyor"}
                        {progress >= 85 && progress < 95 && "Arıza raporu oluşturuluyor"}
                        {progress >= 95 && progress < 100 && "Rapor kaydediliyor"}
                        {progress === 100 && "Tamamlandı!"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {progress < 30 && "Sensör verilerinden anomali parametreleri çıkarılıyor"}
                        {progress >= 30 && progress < 50 && "Sıcaklık, titreşim ve akım değerleri inceleniyor"}
                        {progress >= 50 && progress < 70 && "Yapay zeka modeli arıza analizi yapıyor"}
                        {progress >= 70 && progress < 85 && "Kritik eşik değerleri ve risk faktörleri belirleniyor"}
                        {progress >= 85 && progress < 100 && "Detaylı arıza raporu hazırlanıyor"}
                        {progress === 100 && "Rapor başarıyla oluşturuldu"}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Motor Info */}
            <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
              <span>Motor: MOTOR-001</span>
              <span>Anomali Skoru: {result?.anomaly_score?.toFixed(4)}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  )
}

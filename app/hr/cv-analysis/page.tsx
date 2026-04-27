"use client"

import { useState, useCallback, useEffect } from "react"
import { HRSidebar } from "@/components/hr-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { IconUpload, IconFileText, IconX, IconLoader2, IconAlertCircle, IconEye, IconTrash } from "@tabler/icons-react"

interface CVAnalysis {
  id: number
  original_filename: string
  analysis_status: string
  full_name?: string
  email?: string
  phone_number?: string
  location?: string
  linkedin_url?: string
  github_url?: string
  education_summary?: string
  work_experience?: string
  skills?: string
  overall_summary?: string
  strength_areas?: string
  improvement_areas?: string
  recommended_roles?: string
  created_at: string
}

export default function CVAnalysisPage() {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [recentAnalyses, setRecentAnalyses] = useState<CVAnalysis[]>([])
  const [selectedAnalysis, setSelectedAnalysis] = useState<CVAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [estimatedTime, setEstimatedTime] = useState<string>("")
  const [batchProgress, setBatchProgress] = useState<string>("")
  const [isBatchMode, setIsBatchMode] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    setIsAuthenticated(!!token)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      if (files.length > 1) {
        setIsBatchMode(true)
        setSelectedFiles(files)
        await calculateEstimatedTime(files.length)
      } else {
        await handleFileUpload(files[0])
      }
    }
  }, [])

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const fileArray = Array.from(files)
      if (fileArray.length > 1) {
        setIsBatchMode(true)
        setSelectedFiles(fileArray)
        await calculateEstimatedTime(fileArray.length)
      } else {
        await handleFileUpload(fileArray[0])
      }
    }
  }, [])

  const handleFileUpload = async (file: File) => {
    const formData = new FormData()
    formData.append("file", file)

    setIsUploading(true)
    setUploadProgress(0)
    setError(null)

    try {
      // Check for token
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("Lütfen önce giriş yapın")
      }

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const response = await fetch("/api/cv-analysis/upload", {
        method: "POST",
        body: formData,
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.detail || "Upload failed")
      }

      const result = await response.json()
      setRecentAnalyses((prev) => [result, ...prev].slice(0, 5))
      setSelectedAnalysis(result)

      setTimeout(() => {
        setIsUploading(false)
        setUploadProgress(0)
      }, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed")
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  const calculateEstimatedTime = async (fileCount: number) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const response = await fetch(`/api/cv-analysis/batch-estimate?file_count=${fileCount}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setEstimatedTime(data.estimated_time_formatted)
      }
    } catch (err) {
      console.error("Failed to calculate estimate:", err)
    }
  }

  const handleBatchUpload = async () => {
    if (selectedFiles.length === 0) return

    const formData = new FormData()
    selectedFiles.forEach((file) => {
      formData.append("files", file)
    })

    setIsUploading(true)
    setUploadProgress(0)
    setError(null)
    setBatchProgress("Başlatılıyor...")

    try {
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("Lütfen önce giriş yapın")
      }

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 95) {
            clearInterval(progressInterval)
            return 95
          }
          return prev + 5
        })
      }, 2000)

      const response = await fetch("/api/cv-analysis/batch-upload", {
        method: "POST",
        body: formData,
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || errorData.detail || "Batch upload failed")
      }

      const result = await response.json()

      setBatchProgress(`Tamamlandı! ${result.successful} başarılı, ${result.failed} başarısız`)

      // Add successful results to recent analyses
      if (result.results && result.results.length > 0) {
        setRecentAnalyses((prev) => [...result.results, ...prev].slice(0, 10))
        setSelectedAnalysis(result.results[0])
      }

      setTimeout(() => {
        setIsUploading(false)
        setUploadProgress(0)
        setIsBatchMode(false)
        setSelectedFiles([])
        setEstimatedTime("")
        setBatchProgress("")
      }, 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Batch upload failed")
      setIsUploading(false)
      setUploadProgress(0)
      setBatchProgress("")
    }
  }

  const handleCancelBatch = () => {
    setIsBatchMode(false)
    setSelectedFiles([])
    setEstimatedTime("")
    setBatchProgress("")
  }

  const handleViewAnalysis = (analysis: CVAnalysis) => {
    setSelectedAnalysis(analysis)
  }

  const handleDeleteAnalysis = async (id: number) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("Lütfen önce giriş yapın")
      }

      const response = await fetch(`/api/cv-analysis/analyses?id=${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error("Delete failed")
      }

      setRecentAnalyses((prev) => prev.filter((a) => a.id !== id))
      if (selectedAnalysis?.id === id) {
        setSelectedAnalysis(null)
      }
    } catch (err) {
      setError("Failed to delete analysis")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Tamamlandı</Badge>
      case "processing":
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">İşleniyor</Badge>
      case "failed":
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Başarısız</Badge>
      default:
        return <Badge className="bg-gray-500/10 text-gray-600 border-gray-500/20">Bekliyor</Badge>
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
      <HRSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                {!isAuthenticated ? (
                  <Card className="max-w-md mx-auto mt-8">
                    <CardContent className="flex flex-col items-center justify-center py-16">
                      <IconAlertCircle className="w-16 h-16 text-yellow-600 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        Giriş Yapmalısınız
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                        CV analizi özelliğini kullanmak için önce giriş yapmalısınız.
                      </p>
                      <Button onClick={() => window.location.href = "/login"}>
                        Giriş Yap
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    <div className="mb-6">
                      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        CV Analizi
                      </h1>
                      <p className="text-gray-600 dark:text-gray-400 mt-2">
                        CV dosyalarını yükleyin ve yapay zeka ile detaylı analiz alın
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Upload Section */}
                      <div className="lg:col-span-1">
                        <Card className="border-2 border-dashed transition-all duration-300 hover:border-gray-400 dark:hover:border-gray-600">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <IconUpload className="w-5 h-5" />
                              CV Yükle
                            </CardTitle>
                            <CardDescription>
                              PDF, DOCX veya TXT formatında CV dosyalarınızı yükleyin
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div
                              className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                                isDragging
                                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20"
                                  : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600"
                              }`}
                              onDragOver={handleDragOver}
                              onDragLeave={handleDragLeave}
                              onDrop={handleDrop}
                            >
                              <input
                                type="file"
                                id="cv-upload"
                                className="hidden"
                                accept=".pdf,.docx,.doc,.txt"
                                onChange={handleFileSelect}
                                disabled={isUploading}
                                multiple
                              />
                              <label
                                htmlFor="cv-upload"
                                className="cursor-pointer"
                              >
                                <div className="flex flex-col items-center gap-4">
                                  {isUploading ? (
                                    <IconLoader2 className="w-12 h-12 text-blue-600 animate-spin" />
                                  ) : (
                                    <IconFileText className="w-12 h-12 text-gray-400" />
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                      {isUploading ? "Yükleniyor..." : "Dosyayı buraya sürükleyin"}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                      veya tıklayarak seçin (Çoklu seçim desteklenir)
                                    </p>
                                  </div>
                                </div>
                              </label>

                              {isUploading && (
                                <div className="mt-4">
                                  <Progress value={uploadProgress} className="h-2" />
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                    {uploadProgress}%
                                  </p>
                                  {batchProgress && (
                                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                                      {batchProgress}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            {isBatchMode && !isUploading && (
                              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <div className="flex items-start gap-3">
                                  <IconFileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                  <div className="flex-1">
                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                      Toplu CV Yükleme
                                    </h4>
                                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                                      {selectedFiles.length} dosya seçildi
                                    </p>
                                    {estimatedTime && (
                                      <p className="text-sm text-blue-600 dark:text-blue-400 mb-3">
                                        ⏱️ Tahmini süre: {estimatedTime}
                                      </p>
                                    )}
                                    <div className="flex gap-2">
                                      <Button
                                        onClick={handleBatchUpload}
                                        className="flex-1"
                                        size="sm"
                                      >
                                        <IconUpload className="w-4 h-4 mr-2" />
                                        Tümünü Yükle
                                      </Button>
                                      <Button
                                        onClick={handleCancelBatch}
                                        variant="outline"
                                        size="sm"
                                      >
                                        İptal
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {error && (
                              <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
                                <IconAlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>

                        {/* Recent Analyses */}
                        {recentAnalyses.length > 0 && (
                          <Card className="mt-6">
                            <CardHeader>
                              <CardTitle className="text-lg">Son Analizler</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {recentAnalyses.map((analysis) => (
                                  <div
                                    key={analysis.id}
                                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors"
                                  >
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                      <IconFileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                          {analysis.original_filename}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                          {analysis.full_name || "İsimsiz"}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {getStatusBadge(analysis.analysis_status)}
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleViewAnalysis(analysis)}
                                      >
                                        <IconEye className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDeleteAnalysis(analysis.id)}
                                      >
                                        <IconTrash className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>

                      {/* Analysis Results */}
                      <div className="lg:col-span-2">
                        {selectedAnalysis ? (
                          <Card>
                            <CardHeader>
                              <div className="flex items-start justify-between">
                                <div>
                                  <CardTitle className="flex items-center gap-2">
                                    <IconFileText className="w-5 h-5" />
                                    {selectedAnalysis.original_filename}
                                  </CardTitle>
                                  <CardDescription className="mt-1">
                                    {selectedAnalysis.full_name && (
                                      <span className="font-medium text-gray-900 dark:text-white">
                                        {selectedAnalysis.full_name}
                                      </span>
                                    )}
                                  </CardDescription>
                                </div>
                                {getStatusBadge(selectedAnalysis.analysis_status)}
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-6">
                              {selectedAnalysis.analysis_status === "completed" ? (
                                <>
                                  {/* Contact Information */}
                                  <div>
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                      İletişim Bilgileri
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                      {selectedAnalysis.email && (
                                        <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">E-posta</p>
                                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {selectedAnalysis.email}
                                          </p>
                                        </div>
                                      )}
                                      {selectedAnalysis.phone_number && (
                                        <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Telefon</p>
                                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {selectedAnalysis.phone_number}
                                          </p>
                                        </div>
                                      )}
                                      {selectedAnalysis.location && (
                                        <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Konum</p>
                                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {selectedAnalysis.location}
                                          </p>
                                        </div>
                                      )}
                                      {selectedAnalysis.linkedin_url && (
                                        <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">LinkedIn</p>
                                          <a
                                            href={selectedAnalysis.linkedin_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                          >
                                            Profil
                                          </a>
                                        </div>
                                      )}
                                      {selectedAnalysis.github_url && (
                                        <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">GitHub</p>
                                          <a
                                            href={selectedAnalysis.github_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                          >
                                            Profil
                                          </a>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <Separator />

                                  {/* Overall Summary */}
                                  {selectedAnalysis.overall_summary && (
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        Genel Özet
                                      </h3>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {selectedAnalysis.overall_summary}
                                      </p>
                                    </div>
                                  )}

                                  <Separator />

                                  {/* Education */}
                                  {selectedAnalysis.education_summary && (
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        Eğitim Bilgileri
                                      </h3>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {selectedAnalysis.education_summary}
                                      </p>
                                    </div>
                                  )}

                                  <Separator />

                                  {/* Work Experience */}
                                  {selectedAnalysis.work_experience && (
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        İş Deneyimi
                                      </h3>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {selectedAnalysis.work_experience}
                                      </p>
                                    </div>
                                  )}

                                  <Separator />

                                  {/* Skills */}
                                  {selectedAnalysis.skills && (
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        Yetenekler
                                      </h3>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {selectedAnalysis.skills}
                                      </p>
                                    </div>
                                  )}

                                  <Separator />

                                  {/* Strengths */}
                                  {selectedAnalysis.strength_areas && (
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        Güçlü Yönler
                                      </h3>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {selectedAnalysis.strength_areas}
                                      </p>
                                    </div>
                                  )}

                                  <Separator />

                                  {/* Improvements */}
                                  {selectedAnalysis.improvement_areas && (
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        Geliştirilebilir Alanlar
                                      </h3>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {selectedAnalysis.improvement_areas}
                                      </p>
                                    </div>
                                  )}

                                  <Separator />

                                  {/* Recommended Roles */}
                                  {selectedAnalysis.recommended_roles && (
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        Önerilen Pozisyonlar
                                      </h3>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                        {selectedAnalysis.recommended_roles}
                                      </p>
                                    </div>
                                  )}
                                </>
                              ) : selectedAnalysis.analysis_status === "processing" ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                  <IconLoader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    CV analiz ediliyor...
                                  </p>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center justify-center py-12">
                                  <IconX className="w-12 h-12 text-red-600 mb-4" />
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Analiz başarısız oldu
                                  </p>
                                  {selectedAnalysis.error_message && (
                                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                                      {selectedAnalysis.error_message}
                                    </p>
                                  )}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        ) : (
                          <Card>
                            <CardContent className="flex flex-col items-center justify-center py-16">
                              <IconFileText className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
                              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                                Analiz sonuçlarını görmek için bir CV yükleyin
                              </p>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
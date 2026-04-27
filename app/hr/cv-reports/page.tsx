"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { HRSidebar } from "@/components/hr-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import {
  IconFileText,
  IconSearch,
  IconEye,
  IconTrash,
  IconCalendar,
  IconMail,
  IconPhone,
  IconMapPin,
  IconBrandLinkedin,
  IconBrandGithub,
  IconDownload,
  IconFileSpreadsheet,
  IconChecklist,
  IconX,
} from "@tabler/icons-react"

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

export default function CVReportsPage() {
  const router = useRouter()
  const [analyses, setAnalyses] = useState<CVAnalysis[]>([])
  const [filteredAnalyses, setFilteredAnalyses] = useState<CVAnalysis[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAnalysis, setSelectedAnalysis] = useState<CVAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [selectedCVIds, setSelectedCVIds] = useState<number[]>([])
  const [isSelectMode, setIsSelectMode] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }
    setIsAuthenticated(true)
  }, [router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchAnalyses()
    }
  }, [page, isAuthenticated])

  useEffect(() => {
    if (searchTerm) {
      const filtered = analyses.filter((analysis) =>
        analysis.original_filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (analysis.full_name && analysis.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (analysis.email && analysis.email.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      setFilteredAnalyses(filtered)
    } else {
      setFilteredAnalyses(analyses)
    }
  }, [searchTerm, analyses])

  const fetchAnalyses = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      if (!token) {
        setError("Lütfen önce giriş yapın")
        return
      }

      console.log("Fetching CV analyses...")
      const response = await fetch(`/api/cv-analysis/analyses?page=${page}&page_size=20`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      console.log("Response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error("API Error:", errorData)
        setError(errorData.error || "Analizler yüklenirken hata oluştu")
        return
      }

      const data = await response.json()
      console.log("Received data:", data)
      console.log("Data structure:", JSON.stringify(data, null, 2))

      if (data.analyses && Array.isArray(data.analyses)) {
        // Filter out any undefined or null entries
        const validAnalyses = data.analyses.filter(a => a && a.id !== undefined)
        console.log("Valid analyses:", validAnalyses)

        setAnalyses(validAnalyses)
        setFilteredAnalyses(validAnalyses)
        setTotal(data.total || validAnalyses.length)
      } else {
        console.error("Invalid data format:", data)
        setError("Geçersiz veri formatı")
      }
    } catch (err) {
      console.error("Fetch error:", err)
      setError("Analizler yüklenirken hata oluştu: " + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAnalysis = async (id: number) => {
    if (!confirm("Bu analizi silmek istediğinizden emin misiniz?")) return

    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/cv-analysis/analyses/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error("Delete failed")
      }

      setAnalyses((prev) => prev.filter((a) => a.id !== id))
      setFilteredAnalyses((prev) => prev.filter((a) => a.id !== id))
      setTotal((prev) => prev - 1)

      if (selectedAnalysis?.id === id) {
        setSelectedAnalysis(null)
      }
    } catch (err) {
      setError("Silme işlemi başarısız oldu")
    }
  }

  const handleExportCSV = async () => {
    try {
      setIsExporting(true)
      const token = localStorage.getItem("token")
      if (!token) {
        setError("Lütfen önce giriş yapın")
        return
      }

      // Determine which IDs to export
      const idsToExport = selectedCVIds.length > 0 ? selectedCVIds : filteredAnalyses.map(a => a.id)

      const response = await fetch(`/api/cv-analysis/export-csv`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ cv_ids: idsToExport })
      })

      if (!response.ok) {
        const contentType = response.headers.get("content-type")
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json()
          throw new Error(errorData.detail || errorData.error || "CSV export failed")
        } else {
          throw new Error("CSV export failed")
        }
      }

      // Get the blob from response
      const blob = await response.blob()

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `cv_analiz_raporu_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      // Reset selection after export
      setSelectedCVIds([])
      setIsSelectMode(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV export failed")
    } finally {
      setIsExporting(false)
    }
  }

  const handleToggleSelectMode = () => {
    setIsSelectMode(!isSelectMode)
    setSelectedCVIds([])
  }

  const handleToggleCV = (id: number) => {
    setSelectedCVIds(prev =>
      prev.includes(id)
        ? prev.filter(cvId => cvId !== id)
        : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedCVIds.length === filteredAnalyses.length) {
      setSelectedCVIds([])
    } else {
      setSelectedCVIds(filteredAnalyses.map(a => a.id))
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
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
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        CV Raporları
                      </h1>
                      <p className="text-gray-600 dark:text-gray-400 mt-2">
                        Tüm CV analizlerini görüntüleyin ve yönetin
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isSelectMode ? (
                        <>
                          <Button
                            onClick={handleToggleSelectMode}
                            variant="outline"
                            className="gap-2"
                          >
                            <IconX className="w-4 h-4" />
                            İptal
                          </Button>
                          <Button
                            onClick={handleExportCSV}
                            disabled={isExporting || selectedCVIds.length === 0}
                            className="gap-2"
                          >
                            {isExporting ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Dışa Aktarılıyor...
                              </>
                            ) : (
                              <>
                                <IconFileSpreadsheet className="w-4 h-4" />
                                Seçilenleri İndir ({selectedCVIds.length})
                              </>
                            )}
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            onClick={handleToggleSelectMode}
                            variant="outline"
                            disabled={filteredAnalyses.length === 0}
                            className="gap-2"
                          >
                            <IconChecklist className="w-4 h-4" />
                            Seç
                          </Button>
                          <Button
                            onClick={handleExportCSV}
                            disabled={isExporting || filteredAnalyses.length === 0}
                            className="gap-2"
                          >
                            {isExporting ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Dışa Aktarılıyor...
                              </>
                            ) : (
                              <>
                                <IconFileSpreadsheet className="w-4 h-4" />
                                Tümünü İndir
                              </>
                            )}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Search Bar */}
                <Card className="mb-6">
                  <CardContent className="pt-6">
                    <div className="relative">
                      <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        type="text"
                        placeholder="İsim, e-posta veya dosya adı ile ara..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-4">
                        <p>Toplam {total} analiz</p>
                        <p>{filteredAnalyses.length} sonuç gösteriliyor</p>
                        {isSelectMode && (
                          <p className="text-blue-600 dark:text-blue-400 font-medium">
                            {selectedCVIds.length} seçildi
                          </p>
                        )}
                      </div>
                      {isSelectMode && filteredAnalyses.length > 0 && (
                        <Button
                          onClick={handleSelectAll}
                          variant="ghost"
                          size="sm"
                          className="text-xs"
                        >
                          {selectedCVIds.length === filteredAnalyses.length ? "Tümünü Kaldır" : "Tümünü Seç"}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Error Message */}
                {error && (
                  <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
                  </div>
                )}

                {/* Loading State */}
                {loading ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-16">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white"></div>
                    </CardContent>
                  </Card>
                ) : filteredAnalyses.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-16">
                      <IconFileText className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
                      <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                        {searchTerm ? "Aramanıza uygun sonuç bulunamadı" : "Henüz CV analizi yok"}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredAnalyses.map((analysis) => (
                      <Card
                        key={analysis.id}
                        className={`hover:shadow-lg transition-shadow duration-200 ${
                          isSelectMode ? "cursor-pointer" : ""
                        } ${
                          selectedCVIds.includes(analysis.id) ? "ring-2 ring-blue-500 bg-blue-50/50 dark:bg-blue-950/20" : ""
                        }`}
                        onClick={() => {
                          if (isSelectMode) {
                            handleToggleCV(analysis.id)
                          } else {
                            setSelectedAnalysis(analysis)
                          }
                        }}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              {isSelectMode && (
                                <Checkbox
                                  checked={selectedCVIds.includes(analysis.id)}
                                  onCheckedChange={() => handleToggleCV(analysis.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="mt-1"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <CardTitle className="text-base truncate flex items-center gap-2">
                                  <IconFileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                  <span className="truncate">{analysis.original_filename}</span>
                                </CardTitle>
                                {analysis.full_name && (
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 truncate">
                                    {analysis.full_name}
                                  </p>
                                )}
                              </div>
                            </div>
                            {getStatusBadge(analysis.analysis_status)}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {analysis.email && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <IconMail className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">{analysis.email}</span>
                            </div>
                          )}
                          {analysis.phone_number && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <IconPhone className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">{analysis.phone_number}</span>
                            </div>
                          )}
                          {analysis.location && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <IconMapPin className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">{analysis.location}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500 pt-2 border-t border-gray-200 dark:border-gray-800">
                            <IconCalendar className="w-4 h-4 flex-shrink-0" />
                            <span className="text-xs">{formatDate(analysis.created_at)}</span>
                          </div>
                          {!isSelectMode && (
                            <div className="flex gap-2 pt-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setSelectedAnalysis(analysis)
                                }}
                              >
                                <IconEye className="w-4 h-4 mr-2" />
                                Görüntüle
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  const token = localStorage.getItem("token")
                                  const link = document.createElement('a')
                                  link.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cv-analysis/download/${analysis.id}?token=${token}`
                                  link.download = analysis.original_filename
                                  link.target = '_blank'
                                  document.body.appendChild(link)
                                  link.click()
                                  document.body.removeChild(link)
                                }}
                              >
                                <IconDownload className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDeleteAnalysis(analysis.id)
                                }}
                              >
                                <IconTrash className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {total > 20 && (
                  <div className="flex justify-center mt-6 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Önceki
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={page * 20 >= total}
                    >
                      Sonraki
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selectedAnalysis} onOpenChange={() => setSelectedAnalysis(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            {selectedAnalysis && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-xl">
                    <IconFileText className="w-5 h-5" />
                    {selectedAnalysis.original_filename}
                  </DialogTitle>
                  <DialogDescription className="text-base">
                    {selectedAnalysis.full_name && (
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedAnalysis.full_name}
                      </span>
                    )}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                  {selectedAnalysis.analysis_status === "completed" ? (
                    <>
                      {/* Contact Information */}
                      <div className="grid grid-cols-2 gap-4">
                        {selectedAnalysis.email && (
                          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                            <div className="flex items-center gap-2 mb-2">
                              <IconMail className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                              <p className="text-xs text-gray-600 dark:text-gray-400">E-posta</p>
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedAnalysis.email}
                            </p>
                          </div>
                        )}
                        {selectedAnalysis.phone_number && (
                          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                            <div className="flex items-center gap-2 mb-2">
                              <IconPhone className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                              <p className="text-xs text-gray-600 dark:text-gray-400">Telefon</p>
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedAnalysis.phone_number}
                            </p>
                          </div>
                        )}
                        {selectedAnalysis.location && (
                          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                            <div className="flex items-center gap-2 mb-2">
                              <IconMapPin className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                              <p className="text-xs text-gray-600 dark:text-gray-400">Konum</p>
                            </div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {selectedAnalysis.location}
                            </p>
                          </div>
                        )}
                        {selectedAnalysis.linkedin_url && (
                          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                            <div className="flex items-center gap-2 mb-2">
                              <IconBrandLinkedin className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                              <p className="text-xs text-gray-600 dark:text-gray-400">LinkedIn</p>
                            </div>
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
                          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                            <div className="flex items-center gap-2 mb-2">
                              <IconBrandGithub className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                              <p className="text-xs text-gray-600 dark:text-gray-400">GitHub</p>
                            </div>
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
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        CV analiz ediliyor...
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Analiz başarısız oldu
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
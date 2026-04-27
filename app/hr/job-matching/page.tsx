"use client"

import { useState, useEffect } from "react"
import { HRSidebar } from "@/components/hr-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { IconPlus, IconBriefcase, IconMapPin, IconClock, IconStar, IconLoader2, IconAlertCircle, IconUser, IconCode, IconBuilding, IconFileText, IconDownload, IconChevronDown, IconChevronUp, IconFileSpreadsheet } from "@tabler/icons-react"
import { Progress } from "@/components/ui/progress"

interface Job {
  id: number
  title: string
  department: string
  location: string
  employment_type: string
  experience_required: string
  required_skills: string[]
  preferred_skills: string[]
  description: string
  created_at: string
}

interface MatchedCV {
  cv_id: number
  full_name: string
  email: string
  phone_number: string
  location: string
  skills: string[]
  experience_years: number
  match_score: number
  match_details: {
    location_match: boolean
    skills_match_percentage: number
    experience_match: boolean
    matched_skills: string[]
    missing_skills: string[]
  }
}

interface CVDetail {
  id: number
  original_filename: string
  file_path: string
  full_name: string
  email: string
  phone_number: string
  location: string
  linkedin_url: string
  github_url: string
  education_summary: string
  work_experience: string
  skills: string
  overall_summary: string
  strength_areas: string
  improvement_areas: string
  recommended_roles: string
}

export default function JobMatchingPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [matchedCVs, setMatchedCVs] = useState<MatchedCV[]>([])
  const [selectedCVDetail, setSelectedCVDetail] = useState<CVDetail | null>(null)
  const [isLoadingCVDetail, setIsLoadingCVDetail] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isMatching, setIsMatching] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isExportingCSV, setIsExportingCSV] = useState(false)

  const [newJob, setNewJob] = useState({
    title: "",
    department: "",
    location: "",
    employment_type: "full-time",
    experience_required: "",
    required_skills: "",
    preferred_skills: "",
    description: ""
  })

  useEffect(() => {
    const token = localStorage.getItem("token")
    setIsAuthenticated(!!token)
    if (token) {
      fetchJobs()
    }
  }, [])

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/job-matching/jobs`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setJobs(data)
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err)
    }
  }

  const handleCreateJob = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("Lütfen önce giriş yapın")
      }

      const jobData = {
        ...newJob,
        required_skills: newJob.required_skills.split(",").map(s => s.trim()).filter(s => s),
        preferred_skills: newJob.preferred_skills.split(",").map(s => s.trim()).filter(s => s)
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/job-matching/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(jobData)
      })

      if (!response.ok) {
        throw new Error("İş ilanı oluşturulamadı")
      }

      const createdJob = await response.json()
      setJobs([createdJob, ...jobs])
      setIsDialogOpen(false)
      setNewJob({
        title: "",
        department: "",
        location: "",
        employment_type: "full-time",
        experience_required: "",
        required_skills: "",
        preferred_skills: "",
        description: ""
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "İş ilanı oluşturulamadı")
    } finally {
      setIsLoading(false)
    }
  }

  const handleMatchJob = async (job: Job) => {
    setSelectedJob(job)
    setIsMatching(true)
    setError(null)
    setSelectedCVDetail(null)

    try {
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("Lütfen önce giriş yapın")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/job-matching/match?job_id=${job.id}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error("Eşleştirme başarısız oldu")
      }

      const matches = await response.json()
      setMatchedCVs(matches)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eşleştirme başarısız oldu")
    } finally {
      setIsMatching(false)
    }
  }

  const handleViewCVDetail = async (cvId: number) => {
    // If already viewing this CV, close it
    if (selectedCVDetail?.id === cvId) {
      setSelectedCVDetail(null)
      return
    }

    setIsLoadingCVDetail(true)
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("Lütfen önce giriş yapın")
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/cv-analysis/analyses/${cvId}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error("CV detayları alınamadı")
      }

      const cvDetail = await response.json()
      setSelectedCVDetail(cvDetail)
    } catch (err) {
      setError(err instanceof Error ? err.message : "CV detayları alınamadı")
    } finally {
      setIsLoadingCVDetail(false)
    }
  }

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200"
    if (score >= 60) return "text-blue-600 bg-blue-50 dark:bg-blue-950/20 border-blue-200"
    if (score >= 40) return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200"
    return "text-gray-600 bg-gray-50 dark:bg-gray-950/20 border-gray-200"
  }

  const handleExportMatchedCVs = async () => {
    if (!selectedJob) return

    try {
      setIsExportingCSV(true)
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("Lütfen önce giriş yapın")
      }

      const response = await fetch(`/api/job-matching/match/export-csv?job_id=${selectedJob.id}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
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
      link.download = `eslesme_raporu_${selectedJob.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV export failed")
    } finally {
      setIsExportingCSV(false)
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
                        İş eşleştirme özelliğini kullanmak için önce giriş yapmalısınız.
                      </p>
                      <Button onClick={() => window.location.href = "/login"}>
                        Giriş Yap
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                          İş Eşleştirme
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                          İş ilanlarınız için en uygun adayları bulun
                        </p>
                      </div>
                      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="gap-2">
                            <IconPlus className="w-4 h-4" />
                            İş İlanı Oluştur
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Yeni İş İlanı</DialogTitle>
                            <DialogDescription>
                              İş ilanı detaylarını girin ve en uygun adayları bulun
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="title">İş Başlığı</Label>
                              <Input
                                id="title"
                                placeholder="Örn: Senior Frontend Developer"
                                value={newJob.title}
                                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="department">Departman</Label>
                                <Input
                                  id="department"
                                  placeholder="Örn: Yazılım Geliştirme"
                                  value={newJob.department}
                                  onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="location">Şehir</Label>
                                <Input
                                  id="location"
                                  placeholder="Örn: İstanbul"
                                  value={newJob.location}
                                  onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="employment_type">Çalışma Şekli</Label>
                                <select
                                  id="employment_type"
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                  value={newJob.employment_type}
                                  onChange={(e) => setNewJob({ ...newJob, employment_type: e.target.value })}
                                >
                                  <option value="full-time">Tam Zamanlı</option>
                                  <option value="part-time">Yarı Zamanlı</option>
                                  <option value="contract">Sözleşmeli</option>
                                  <option value="remote">Uzaktan</option>
                                </select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="experience_required">Deneyim</Label>
                                <Input
                                  id="experience_required"
                                  placeholder="Örn: 3-5 yıl"
                                  value={newJob.experience_required}
                                  onChange={(e) => setNewJob({ ...newJob, experience_required: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="required_skills">Gerekli Yetenekler (virgülle ayırın)</Label>
                              <Input
                                id="required_skills"
                                placeholder="Örn: React, TypeScript, Node.js"
                                value={newJob.required_skills}
                                onChange={(e) => setNewJob({ ...newJob, required_skills: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="preferred_skills">Tercih Edilen Yetenekler (virgülle ayırın)</Label>
                              <Input
                                id="preferred_skills"
                                placeholder="Örn: GraphQL, Docker, AWS"
                                value={newJob.preferred_skills}
                                onChange={(e) => setNewJob({ ...newJob, preferred_skills: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="description">İş Açıklaması</Label>
                              <Textarea
                                id="description"
                                placeholder="İş tanımı ve sorumluluklar..."
                                rows={4}
                                value={newJob.description}
                                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                              />
                            </div>
                            {error && (
                              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
                                <IconAlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
                              </div>
                            )}
                            <Button
                              onClick={handleCreateJob}
                              disabled={isLoading || !newJob.title || !newJob.location}
                              className="w-full"
                            >
                              {isLoading ? (
                                <>
                                  <IconLoader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Oluşturuluyor...
                                </>
                              ) : (
                                "İş İlanı Oluştur"
                              )}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Jobs List */}
                      <div className="lg:col-span-1 space-y-4">
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">İş İlanları</CardTitle>
                            <CardDescription>
                              {jobs.length} aktif ilan
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {jobs.length === 0 ? (
                              <div className="text-center py-8">
                                <IconBriefcase className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  Henüz iş ilanı yok
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {jobs.map((job) => (
                                  <Card
                                    key={job.id}
                                    className={`cursor-pointer transition-all hover:shadow-md ${
                                      selectedJob?.id === job.id
                                        ? "ring-2 ring-blue-500 bg-blue-50/50 dark:bg-blue-950/20"
                                        : ""
                                    }`}
                                    onClick={() => handleMatchJob(job)}
                                  >
                                    <CardContent className="p-4">
                                      <div className="flex items-start gap-3">
                                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                          <IconBriefcase className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                            {job.title}
                                          </h3>
                                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                                            <IconMapPin className="w-3 h-3" />
                                            {job.location}
                                          </div>
                                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                                            <IconClock className="w-3 h-3" />
                                            {job.experience_required}
                                          </div>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>

                      {/* Matched CVs */}
                      <div className="lg:col-span-2">
                        {isMatching ? (
                          <Card>
                            <CardContent className="flex flex-col items-center justify-center py-16">
                              <IconLoader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                En uygun adaylar aranıyor...
                              </p>
                            </CardContent>
                          </Card>
                        ) : selectedJob && matchedCVs.length > 0 ? (
                          <div className="space-y-4">
                            <Card>
                              <CardHeader>
                                <div className="flex items-center justify-between">
                                  <div>
                                    <CardTitle className="flex items-center gap-2">
                                      <IconBriefcase className="w-5 h-5" />
                                      {selectedJob.title}
                                    </CardTitle>
                                    <CardDescription>
                                      {matchedCVs.length} uygun aday bulundu
                                    </CardDescription>
                                  </div>
                                  <Button
                                    onClick={handleExportMatchedCVs}
                                    disabled={isExportingCSV}
                                    variant="outline"
                                    className="gap-2"
                                  >
                                    {isExportingCSV ? (
                                      <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 dark:border-white"></div>
                                        Dışa Aktarılıyor...
                                      </>
                                    ) : (
                                      <>
                                        <IconFileSpreadsheet className="w-4 h-4" />
                                        CSV İndir
                                      </>
                                    )}
                                  </Button>
                                </div>
                              </CardHeader>
                            </Card>

                            {matchedCVs.map((cv) => (
                              <Card key={cv.cv_id} className="overflow-hidden">
                                <CardContent className="p-6">
                                  <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-start gap-4">
                                      <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full">
                                        <IconUser className="w-6 h-6 text-white" />
                                      </div>
                                      <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                          {cv.full_name}
                                        </h3>
                                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                                          <span>{cv.email}</span>
                                          <span>•</span>
                                          <span>{cv.phone_number}</span>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1 text-sm text-gray-600 dark:text-gray-400">
                                          <IconMapPin className="w-4 h-4" />
                                          {cv.location}
                                          <span>•</span>
                                          <IconBuilding className="w-4 h-4" />
                                          {cv.experience_years} yıl deneyim
                                        </div>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${getMatchScoreColor(cv.match_score)}`}>
                                        <IconStar className="w-5 h-5" />
                                        <span className="text-lg font-bold">{cv.match_score}%</span>
                                      </div>
                                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Eşleşme Skoru
                                      </p>
                                    </div>
                                  </div>

                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                        <IconCode className="w-4 h-4" />
                                        Eşleşen Yetenekler
                                      </h4>
                                      <div className="flex flex-wrap gap-2">
                                        {cv.match_details.matched_skills.map((skill, idx) => (
                                          <Badge key={idx} className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20">
                                            {skill}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>

                                    {cv.match_details.missing_skills.length > 0 && (
                                      <div>
                                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                          Eksik Yetenekler
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                          {cv.match_details.missing_skills.map((skill, idx) => (
                                            <Badge key={idx} variant="outline" className="text-gray-600 dark:text-gray-400">
                                              {skill}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                                      <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Konum Uyumu</p>
                                        <Badge className={cv.match_details.location_match ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" : "bg-gray-500/10 text-gray-600 border-gray-500/20"}>
                                          {cv.match_details.location_match ? "Uyumlu" : "Farklı"}
                                        </Badge>
                                      </div>
                                      <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Yetenek Uyumu</p>
                                        <div className="flex items-center gap-2">
                                          <Progress value={cv.match_details.skills_match_percentage} className="h-2" />
                                          <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                            {cv.match_details.skills_match_percentage}%
                                          </span>
                                        </div>
                                      </div>
                                      <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Deneyim Uyumu</p>
                                        <Badge className={cv.match_details.experience_match ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" : "bg-yellow-500/10 text-yellow-700 border-yellow-500/20"}>
                                          {cv.match_details.experience_match ? "Uygun" : "Kısmi"}
                                        </Badge>
                                      </div>
                                    </div>

                                    <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                                      <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => handleViewCVDetail(cv.cv_id)}
                                        disabled={isLoadingCVDetail}
                                      >
                                        {isLoadingCVDetail && selectedCVDetail?.id === cv.cv_id ? (
                                          <>
                                            <IconLoader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Yükleniyor...
                                          </>
                                        ) : selectedCVDetail?.id === cv.cv_id ? (
                                          <>
                                            <IconChevronUp className="w-4 h-4 mr-2" />
                                            Detayları Gizle
                                          </>
                                        ) : (
                                          <>
                                            <IconChevronDown className="w-4 h-4 mr-2" />
                                            Tam CV Raporunu Görüntüle
                                          </>
                                        )}
                                      </Button>
                                    </div>

                                    {selectedCVDetail?.id === cv.cv_id && (
                                      <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-4">
                                        <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                            Genel Özet
                                          </h4>
                                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {selectedCVDetail.overall_summary || "Bilgi yok"}
                                          </p>
                                        </div>

                                        {selectedCVDetail.linkedin_url && (
                                          <div>
                                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                              LinkedIn
                                            </h4>
                                            <a
                                              href={selectedCVDetail.linkedin_url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="text-sm text-blue-600 hover:text-blue-700 underline"
                                            >
                                              {selectedCVDetail.linkedin_url}
                                            </a>
                                          </div>
                                        )}

                                        {selectedCVDetail.github_url && (
                                          <div>
                                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                              GitHub
                                            </h4>
                                            <a
                                              href={selectedCVDetail.github_url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="text-sm text-blue-600 hover:text-blue-700 underline"
                                            >
                                              {selectedCVDetail.github_url}
                                            </a>
                                          </div>
                                        )}

                                        <div>
                                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                            Eğitim Bilgileri
                                          </h4>
                                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedCVDetail.education_summary || "Bilgi yok"}
                                          </p>
                                        </div>

                                        <div>
                                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                            İş Deneyimi
                                          </h4>
                                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedCVDetail.work_experience || "Bilgi yok"}
                                          </p>
                                        </div>

                                        <div>
                                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                            Yetenekler
                                          </h4>
                                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedCVDetail.skills || "Bilgi yok"}
                                          </p>
                                        </div>

                                        <div>
                                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                            Güçlü Yönler
                                          </h4>
                                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedCVDetail.strength_areas || "Bilgi yok"}
                                          </p>
                                        </div>

                                        <div>
                                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                            Geliştirilebilir Alanlar
                                          </h4>
                                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedCVDetail.improvement_areas || "Bilgi yok"}
                                          </p>
                                        </div>

                                        <div>
                                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                            Önerilen Pozisyonlar
                                          </h4>
                                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedCVDetail.recommended_roles || "Bilgi yok"}
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <Card>
                            <CardContent className="flex flex-col items-center justify-center py-16">
                              <IconBriefcase className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
                              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                                {selectedJob
                                  ? "Bu iş için uygun aday bulunamadı"
                                  : "Eşleşme sonuçlarını görmek için bir iş ilanı seçin"}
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

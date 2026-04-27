"use client"

import { useState, useEffect, useRef } from "react"
import { HRSidebar } from "@/components/hr-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InterviewChatMessage } from "@/components/interview-chat-message"
import { VoiceControl } from "@/components/voice-control"
import {
  IconFileText,
  IconSearch,
  IconUser,
  IconMapPin,
  IconBriefcase,
  IconAlertCircle,
  IconPlayerPlay,
  IconPlayerStop,
  IconLoader2,
  IconMessageCircle,
  IconSend,
} from "@tabler/icons-react"
import { aiInterviewApi, CV, Interview, InterviewMessage } from "@/lib/ai-interview-api"

export default function AIInterviewPage() {
  const [cvs, setCvs] = useState<CV[]>([])
  const [filteredCvs, setFilteredCvs] = useState<CV[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCV, setSelectedCV] = useState<CV | null>(null)
  const [currentInterview, setCurrentInterview] = useState<Interview | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isAISpeaking, setIsAISpeaking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState("select")
  const [transcript, setTranscript] = useState("")
  const chatContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const token = localStorage.getItem("token")
    setIsAuthenticated(!!token)
    if (token) {
      fetchCVs()
    }
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = cvs.filter((cv) =>
        cv.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cv.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cv.original_filename.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredCvs(filtered)
    } else {
      setFilteredCvs(cvs)
    }
  }, [searchTerm, cvs])

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [currentInterview?.conversation_history])

  const fetchCVs = async () => {
    try {
      setIsLoading(true)
      const data = await aiInterviewApi.getCVsForInterview()
      setCvs(data)
      setFilteredCvs(data)
    } catch (err) {
      setError("CV'ler yüklenirken hata oluştu")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartInterview = async (cv: CV) => {
    try {
      setIsLoading(true)
      setError(null)
      setSelectedCV(cv)

      const interview = await aiInterviewApi.startInterview(cv.id)
      setCurrentInterview(interview)
      setActiveTab("interview")

      // Play opening message audio if available
      const openingMessage = interview.conversation_history[0]
      if (openingMessage?.audio_url) {
        playAudio(openingMessage.audio_url)
      }
    } catch (err) {
      setError("Görüşme başlatılamadı")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAudioRecorded = async (audioBlob: Blob, transcriptText: string) => {
    if (!currentInterview) return

    try {
      setIsProcessing(true)
      setError(null)

      // Use the transcript from speech recognition
      const messageText = transcriptText || "Ses mesajı alındı"

      const response = await aiInterviewApi.sendMessage(currentInterview.id, messageText)

      // Update conversation history
      const updatedInterview = await aiInterviewApi.getInterview(currentInterview.id)
      setCurrentInterview(updatedInterview)

      // Play AI response audio
      if (response.audio_url) {
        playAudio(response.audio_url)
      }
    } catch (err) {
      setError("Mesaj gönderilemedi")
      console.error(err)
    } finally {
      setIsProcessing(false)
      // Clear transcript after message is sent
      setTranscript("")
    }
  }

  const handleSendTranscript = async () => {
    if (!currentInterview || !transcript.trim()) return

    try {
      setIsProcessing(true)
      setError(null)

      const response = await aiInterviewApi.sendMessage(currentInterview.id, transcript)

      // Update conversation history
      const updatedInterview = await aiInterviewApi.getInterview(currentInterview.id)
      setCurrentInterview(updatedInterview)

      // Clear transcript
      setTranscript("")

      // Play AI response audio
      if (response.audio_url) {
        playAudio(response.audio_url)
      }
    } catch (err) {
      setError("Mesaj gönderilemedi")
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleEndInterview = async () => {
    if (!currentInterview) return

    try {
      setIsLoading(true)
      const endedInterview = await aiInterviewApi.endInterview(currentInterview.id)
      setCurrentInterview(endedInterview)
    } catch (err) {
      setError("Görüşme sonlandırılamadı")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const playAudio = (audioUrl: string) => {
    setIsAISpeaking(true)
    const fullUrl = aiInterviewApi.getAudioUrl(audioUrl)
    const audio = new Audio(fullUrl)
    audio.onended = () => setIsAISpeaking(false)
    audio.onerror = () => setIsAISpeaking(false)
    audio.play()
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
                        AI ön görüşme özelliğini kullanmak için önce giriş yapmalısınız.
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
                        AI Ön Görüşme
                      </h1>
                      <p className="text-gray-600 dark:text-gray-400 mt-2">
                        Adaylarla yapay zeka destekli sesli görüşme yapın
                      </p>
                    </div>

                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                      <TabsList className="grid w-full max-w-md grid-cols-2">
                        <TabsTrigger value="select" className="gap-2">
                          <IconUser className="w-4 h-4" />
                          Aday Seçimi
                        </TabsTrigger>
                        <TabsTrigger value="interview" className="gap-2" disabled={!currentInterview}>
                          <IconMessageCircle className="w-4 h-4" />
                          Görüşme
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="select" className="mt-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* CV List */}
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-lg">Adaylar</CardTitle>
                              <CardDescription>
                                Görüşme yapmak için bir aday seçin
                              </CardDescription>
                            </CardHeader>
                            <CardContent>
                              {/* Search */}
                              <div className="relative mb-4">
                                <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                  type="text"
                                  placeholder="Aday ara..."
                                  className="pl-10"
                                  value={searchTerm}
                                  onChange={(e) => setSearchTerm(e.target.value)}
                                />
                              </div>

                              {/* CV List */}
                              {isLoading ? (
                                <div className="flex items-center justify-center py-8">
                                  <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                </div>
                              ) : filteredCvs.length === 0 ? (
                                <div className="text-center py-8">
                                  <IconFileText className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {searchTerm ? "Aday bulunamadı" : "Henüz CV yok"}
                                  </p>
                                </div>
                              ) : (
                                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                                  {filteredCvs.map((cv) => (
                                    <Card
                                      key={cv.id}
                                      className={`cursor-pointer transition-all hover:shadow-md ${
                                        selectedCV?.id === cv.id
                                          ? "ring-2 ring-blue-500 bg-blue-50/50 dark:bg-blue-950/20"
                                          : ""
                                      }`}
                                      onClick={() => setSelectedCV(cv)}
                                    >
                                      <CardContent className="p-4">
                                        <div className="flex items-start gap-3">
                                          <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                                            <IconUser className="w-5 h-5 text-white" />
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                              {cv.full_name || cv.original_filename}
                                            </h3>
                                            {cv.email && (
                                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                                                {cv.email}
                                              </p>
                                            )}
                                            <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                              {cv.location && (
                                                <>
                                                  <IconMapPin className="w-3 h-3" />
                                                  <span>{cv.location}</span>
                                                </>
                                              )}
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

                          {/* CV Preview */}
                          <Card>
                            <CardContent className="flex flex-col items-center justify-center py-16">
                              {selectedCV ? (
                                <>
                                  <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-6">
                                    <IconUser className="w-12 h-12 text-white" />
                                  </div>
                                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                    {selectedCV.full_name || "Aday"}
                                  </h3>
                                  {selectedCV.overall_summary && (
                                    <p className="text-sm text-gray-600 dark:text-gray-400 text-center max-w-md mb-6">
                                      {selectedCV.overall_summary}
                                    </p>
                                  )}
                                  <Button
                                    onClick={() => handleStartInterview(selectedCV)}
                                    disabled={isLoading}
                                    className="gap-2"
                                  >
                                    {isLoading ? (
                                      <>
                                        <IconLoader2 className="w-4 h-4 animate-spin" />
                                        Başlatılıyor...
                                      </>
                                    ) : (
                                      <>
                                        <IconPlayerPlay className="w-4 h-4" />
                                        Görüşme Başlat
                                      </>
                                    )}
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <IconBriefcase className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
                                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                                    Görüşme başlatmak için soldan bir aday seçin
                                  </p>
                                </>
                              )}
                            </CardContent>
                          </Card>
                        </div>
                      </TabsContent>

                      <TabsContent value="interview" className="mt-6">
                        {currentInterview && (
                          <Card className="h-full flex flex-col">
                            <CardHeader className="border-b border-gray-200 dark:border-gray-800">
                              <div className="flex items-center justify-between">
                                <div>
                                  <CardTitle className="flex items-center gap-2">
                                    <IconUser className="w-5 h-5" />
                                    {selectedCV?.full_name || "Aday"}
                                  </CardTitle>
                                  <CardDescription className="mt-1">
                                    {currentInterview.status === "active" ? (
                                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                                        Görüşme Devam Ediyor
                                      </Badge>
                                    ) : (
                                      <Badge className="bg-gray-500/10 text-gray-600 border-gray-500/20">
                                        Görüşme Tamamlandı
                                      </Badge>
                                    )}
                                  </CardDescription>
                                </div>
                                {currentInterview.status === "active" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleEndInterview}
                                    disabled={isLoading}
                                    className="gap-2"
                                  >
                                    <IconPlayerStop className="w-4 h-4" />
                                    Görüşmeyi Bitir
                                  </Button>
                                )}
                              </div>
                            </CardHeader>

                            <CardContent className="flex-1 flex flex-col p-0">
                              {/* Chat Messages */}
                              <div
                                ref={chatContainerRef}
                                className="flex-1 overflow-y-auto p-6 space-y-4"
                                style={{ maxHeight: "500px" }}
                              >
                                {currentInterview.conversation_history.map((message, index) => (
                                  <InterviewChatMessage
                                    key={index}
                                    role={message.role}
                                    content={message.content}
                                    timestamp={message.timestamp}
                                    audioUrl={message.audio_url}
                                  />
                                ))}
                              </div>

                              <Separator />

                              {/* Voice Control */}
                              {currentInterview.status === "active" && (
                                <div className="p-6">
                                  <VoiceControl
                                    onAudioRecorded={handleAudioRecorded}
                                    isProcessing={isProcessing}
                                    isAISpeaking={isAISpeaking}
                                    onTranscriptChange={setTranscript}
                                    transcript={transcript}
                                    onSendTranscript={handleSendTranscript}
                                  />
                                </div>
                              )}

                              {/* Interview Summary */}
                              {currentInterview.status === "completed" && currentInterview.interview_summary && (
                                <div className="p-6 bg-blue-50 dark:bg-blue-950/20">
                                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Görüşme Özeti
                                  </h4>
                                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                    {currentInterview.interview_summary}
                                  </p>
                                  {currentInterview.evaluation_notes && (
                                    <>
                                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mt-4 mb-2">
                                        Değerlendirme Notları
                                      </h4>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                                        {currentInterview.evaluation_notes}
                                      </p>
                                    </>
                                  )}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )}
                      </TabsContent>
                    </Tabs>

                    {/* Error Message */}
                    {error && (
                      <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
                        <IconAlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
                      </div>
                    )}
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

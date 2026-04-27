"use client"

import { useState, useRef, useEffect } from "react"
import { IconMicrophone, IconLoader2, IconSend } from "@tabler/icons-react"

interface VoiceControlProps {
  onAudioRecorded: (blob: Blob, transcript: string) => void
  isProcessing: boolean
  isAISpeaking: boolean
  onTranscriptChange?: (transcript: string) => void
  transcript?: string
  onSendTranscript?: () => void
}

export function VoiceControl({
  onAudioRecorded,
  isProcessing,
  isAISpeaking,
  onTranscriptChange,
  transcript = "",
  onSendTranscript
}: VoiceControlProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [interimTranscript, setInterimTranscript] = useState("")
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    // Initialize speech recognition
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = 'tr-TR'
        recognition.maxAlternatives = 1

        recognition.onresult = (event: any) => {
          let interim = ''
          let final = ''

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              final += transcript + ' '
            } else {
              interim += transcript
            }
          }

          if (final) {
            const newTranscript = (transcript + final).trim()
            onTranscriptChange?.(newTranscript)
          }
          setInterimTranscript(interim)
        }

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          // Don't stop on no-speech or aborted errors
          if (event.error === 'no-speech' || event.error === 'aborted') {
            return
          }
        }

        recognition.onend = () => {
          // Auto-restart if still recording
          if (isRecording) {
            try {
              recognition.start()
            } catch (error) {
              console.error('Failed to restart recognition:', error)
            }
          }
        }

        recognitionRef.current = recognition
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (error) {
          // Ignore errors on cleanup
        }
      }
    }
  }, [isRecording, transcript, onTranscriptChange])

  const startRecording = async () => {
    try {
      // Don't clear transcript - keep accumulating
      setInterimTranscript("")

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      // Setup MediaRecorder
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" })
        const finalTranscript = transcript || "Ses kaydedildi"
        onAudioRecorded(blob, finalTranscript)
        stream.getTracks().forEach(track => track.stop())
      }

      // Setup audio analysis for visualization
      const audioContext = new AudioContext()
      audioContextRef.current = audioContext
      const source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      analyserRef.current = analyser
      source.connect(analyser)

      // Start recording and set state
      mediaRecorder.start()
      setIsRecording(true)

      // Start visualization
      visualize()

      // Start speech recognition immediately
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start()
        } catch (error) {
          console.error("Speech recognition start error:", error)
        }
      }
    } catch (error) {
      console.error("Error accessing microphone:", error)
    }
  }

  const stopRecording = () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") {
      return
    }

    // First set recording to false to prevent auto-restart
    setIsRecording(false)
    setAudioLevel(0)

    // Wait a bit for final speech results
    setTimeout(() => {
      // Stop speech recognition
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (error) {
          console.error("Speech recognition stop error:", error)
        }
      }

      // Stop media recorder
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop()
      }

      // Clear interim transcript
      setInterimTranscript("")

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }
    }, 500)
  }

  const visualize = () => {
    if (!analyserRef.current) return

    const analyser = analyserRef.current
    const dataArray = new Uint8Array(analyser.frequencyBinCount)

    const updateLevel = () => {
      analyser.getByteFrequencyData(dataArray)
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length
      setAudioLevel(Math.min(average / 128, 1))
      animationFrameRef.current = requestAnimationFrame(updateLevel)
    }

    updateLevel()
  }

  const handleMouseDown = () => {
    if (isProcessing || isAISpeaking) return

    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const handleMouseUp = () => {
    // Do nothing - we're using toggle mode now
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    if (isProcessing || isAISpeaking) return

    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault()
    // Do nothing - we're using toggle mode now
  }

  const getStatusText = () => {
    if (isAISpeaking) return "AI konuşuyor..."
    if (isProcessing) return "İşleniyor..."
    if (isRecording) return "Dinleniyor... (Durdurmak için tıklayın)"
    return "Başlamak için tıklayın"
  }

  const getStatusColor = () => {
    if (isAISpeaking) return "text-purple-600 dark:text-purple-400"
    if (isProcessing) return "text-blue-600 dark:text-blue-400"
    if (isRecording) return "text-emerald-600 dark:text-emerald-400"
    return "text-gray-600 dark:text-gray-400"
  }

  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-6">
      {/* Status Text */}
      <div className={`text-sm font-medium transition-colors duration-300 ${getStatusColor()}`}>
        {getStatusText()}
      </div>

      {/* Voice Button Container */}
      <div className="relative">
        {/* Transcript Display - Above the button */}
        {(transcript || interimTranscript) && (
          <div className="absolute bottom-full mb-8 left-1/2 transform -translate-x-1/2 w-96 max-w-[90vw]">
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border-2 border-blue-500 shadow-xl">
              <p className="text-sm text-gray-900 dark:text-white mb-3">
                {transcript}
                {interimTranscript && (
                  <span className="text-gray-500 dark:text-gray-400 italic">
                    {transcript && ' '}
                    {interimTranscript}
                  </span>
                )}
              </p>
              {transcript && onSendTranscript && (
                <button
                  onClick={onSendTranscript}
                  disabled={isProcessing || isAISpeaking}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  <IconSend className="w-4 h-4" />
                  <span className="text-sm font-medium">Gönder</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Outer Pulse Rings */}
        {(isRecording || isAISpeaking) && (
          <>
            <div className="absolute inset-0 -m-4 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 animate-ping"
                 style={{ animationDuration: "2s" }} />
            <div className="absolute inset-0 -m-8 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-600/10 animate-ping"
                 style={{ animationDuration: "3s" }} />
          </>
        )}

        {/* Wave Visualization */}
        {isRecording && (
          <div className="absolute inset-0 flex items-center justify-center">
            {[...Array(8)].map((_, i) => {
              const rotation = (i * 360) / 8
              const scale = 1 + audioLevel * 0.5
              return (
                <div
                  key={i}
                  className="absolute w-32 h-32 rounded-full border-2 border-blue-500/30"
                  style={{
                    transform: `rotate(${rotation}deg) scale(${scale})`,
                    transition: "transform 0.1s ease-out",
                  }}
                />
              )
            })}
          </div>
        )}

        {/* Main Button */}
        <button
          onClick={handleMouseDown}
          onTouchStart={handleTouchStart}
          disabled={isProcessing || isAISpeaking}
          className={`
            relative z-10 w-24 h-24 rounded-full
            bg-gradient-to-br from-blue-500 to-purple-600
            hover:from-blue-600 hover:to-purple-700
            active:scale-95
            disabled:opacity-50 disabled:cursor-not-allowed
            shadow-2xl shadow-blue-500/50
            transition-all duration-300 ease-out
            flex items-center justify-center
            ${isRecording ? "scale-110 shadow-emerald-500/50" : ""}
            ${isAISpeaking ? "animate-pulse" : ""}
          `}
          style={{
            transform: isRecording ? `scale(${1.1 + audioLevel * 0.2})` : undefined,
          }}
        >
          {isProcessing ? (
            <IconLoader2 className="w-10 h-10 text-white animate-spin" />
          ) : (
            <IconMicrophone className="w-10 h-10 text-white" />
          )}
        </button>

        {/* Recording Indicator Dots */}
        {isRecording && (
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce"
                style={{
                  animationDelay: `${i * 0.15}s`,
                  animationDuration: "0.6s",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Audio Level Indicator */}
      {isRecording && (
        <div className="w-64 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-100 ease-out"
            style={{ width: `${audioLevel * 100}%` }}
          />
        </div>
      )}

      {/* Helper Text */}
      <p className="text-xs text-gray-500 dark:text-gray-400 text-center max-w-xs">
        {isRecording
          ? "Konuşun, bittiğinde tekrar tıklayın"
          : isProcessing
          ? "Mesajınız işleniyor..."
          : isAISpeaking
          ? "AI yanıt veriyor..."
          : "Mikrofon butonuna tıklayarak konuşmaya başlayın"}
      </p>
    </div>
  )
}

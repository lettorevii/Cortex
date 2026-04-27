"use client"

import { useState } from "react"
import { IconRobot, IconUser, IconVolume, IconLoader2 } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"

interface InterviewChatMessageProps {
  role: "ai" | "user"
  content: string
  timestamp: string
  audioUrl?: string
}

export function InterviewChatMessage({ role, content, timestamp, audioUrl }: InterviewChatMessageProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)

  const formatTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
  }

  const playAudio = () => {
    if (!audioUrl) return

    if (audio) {
      audio.pause()
      setAudio(null)
      setIsPlayingAudio(false)
      return
    }

    const newAudio = new Audio(audioUrl)
    newAudio.onended = () => {
      setIsPlayingAudio(false)
      setAudio(null)
    }
    newAudio.onerror = () => {
      setIsPlayingAudio(false)
      setAudio(null)
    }

    setAudio(newAudio)
    setIsPlayingAudio(true)
    newAudio.play()
  }

  const isAI = role === "ai"

  return (
    <div className={`flex gap-3 mb-4 ${isAI ? "justify-start" : "justify-end"}`}>
      {isAI && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <IconRobot className="w-5 h-5 text-white" />
        </div>
      )}

      <div className={`flex flex-col max-w-[70%] ${isAI ? "items-start" : "items-end"}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isAI
              ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
              : "bg-gradient-to-br from-blue-500 to-blue-600 text-white"
          }`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
        </div>

        <div className="flex items-center gap-2 mt-1 px-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {formatTime(timestamp)}
          </span>

          {isAI && audioUrl && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={playAudio}
            >
              {isPlayingAudio ? (
                <IconLoader2 className="w-3 h-3 animate-spin" />
              ) : (
                <IconVolume className="w-3 h-3" />
              )}
            </Button>
          )}
        </div>
      </div>

      {!isAI && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
          <IconUser className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  )
}

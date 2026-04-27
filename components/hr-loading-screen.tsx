"use client"

import { useEffect, useState } from "react"
import {
  IconUsers,
  IconBrain,
  IconFileText,
} from "@tabler/icons-react"

interface HRLoadingScreenProps {
  onComplete?: () => void
  minDuration?: number
}

export function HRLoadingScreen({ onComplete, minDuration = 1800 }: HRLoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const [fadeOut, setFadeOut] = useState(false)
  const [activePhase, setActivePhase] = useState(0)

  useEffect(() => {
    const startTime = Date.now()
    const duration = minDuration

    // Phase animation for icons
    const phaseInterval = setInterval(() => {
      setActivePhase(prev => (prev + 1) % 3)
    }, 500)

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime
      // Ease-out cubic for natural progress
      const rawProgress = (elapsed / duration) * 100
      const easedProgress = rawProgress >= 100
        ? 100
        : 1 - Math.pow(1 - rawProgress / 100, 3) * 100

      setProgress(Math.min(easedProgress, 100))

      if (elapsed >= duration) {
        clearInterval(progressInterval)
        clearInterval(phaseInterval)
        setFadeOut(true)

        setTimeout(() => {
          setIsVisible(false)
          onComplete?.()
        }, 400)
      }
    }, 16)

    return () => {
      clearInterval(progressInterval)
      clearInterval(phaseInterval)
    }
  }, [minDuration, onComplete])

  if (!isVisible) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-400 ease-out ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* HR-themed Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Soft Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              radial-gradient(circle at 30px 30px, rgba(139, 92, 246, 0.4) 2px, transparent 2px)
            `,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Floating Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

        {/* Animated Waves */}
        <div className="absolute inset-0">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="absolute inset-0 opacity-[0.02]"
              style={{
                background: `radial-gradient(ellipse at center, transparent 0%, rgba(139, 92, 246, 0.3) 50%, transparent 70%)`,
                animation: `wave ${3 + i * 0.5}s ease-in-out infinite`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Loading Content */}
      <div className="relative z-10 flex flex-col items-center gap-10">
        {/* Icon & Title */}
        <div className="flex flex-col items-center gap-6">
          {/* Animated Icons */}
          <div className="relative">
            {/* Glow Effect */}
            <div
              className="absolute inset-0 rounded-2xl transition-all duration-500"
              style={{
                background: `radial-gradient(circle at center, rgba(139, 92, 246, ${0.2 + activePhase * 0.08}), transparent 70%)`,
                filter: "blur(20px)",
              }}
            />

            {/* Icon Container */}
            <div className="relative bg-card border border-border rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3">
                {/* Users Icon */}
                <IconUsers
                  className={`w-7 h-7 text-purple-500 transition-all duration-500 ${
                    activePhase === 0 ? "scale-110" : "scale-100 opacity-60"
                  }`}
                  strokeWidth={1.5}
                  style={{
                    filter: activePhase === 0 ? "drop-shadow(0 0 8px rgba(139, 92, 246, 0.6))" : "none",
                  }}
                />

                {/* Brain Icon */}
                <IconBrain
                  className={`w-7 h-7 text-violet-500 transition-all duration-500 ${
                    activePhase === 1 ? "scale-110" : "scale-100 opacity-60"
                  }`}
                  strokeWidth={1.5}
                  style={{
                    filter: activePhase === 1 ? "drop-shadow(0 0 8px rgba(139, 92, 246, 0.6))" : "none",
                  }}
                />

                {/* File Icon */}
                <IconFileText
                  className={`w-7 h-7 text-purple-600 transition-all duration-500 ${
                    activePhase === 2 ? "scale-110" : "scale-100 opacity-60"
                  }`}
                  strokeWidth={1.5}
                  style={{
                    filter: activePhase === 2 ? "drop-shadow(0 0 8px rgba(139, 92, 246, 0.6))" : "none",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Title & Subtitle */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              HR AI
            </h1>
            <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">
              Sistem Hazırlanıyor
            </p>
          </div>
        </div>

        {/* Progress Section */}
        <div className="w-full max-w-md space-y-4">
          {/* Progress Bar */}
          <div className="relative h-2 bg-muted rounded-full overflow-hidden border border-border">
            {/* Progress Fill */}
            <div
              className="absolute inset-y-0 left-0 h-full bg-gradient-to-r from-purple-500 via-violet-500 to-purple-600 rounded-full transition-all duration-75 ease-out"
              style={{ width: `${progress}%` }}
            >
              {/* Shimmer Effect */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                style={{
                  animation: "shimmer 1.5s infinite",
                  backgroundSize: "200% 100%",
                }}
              />
            </div>

            {/* Milestone Markers */}
            <div className="absolute inset-0 flex items-center justify-between px-1">
              {[0, 25, 50, 75, 100].map((pos) => (
                <div
                  key={pos}
                  className={`w-1.5 h-1.5 rounded-full bg-background transition-all duration-300 ${
                    progress >= pos ? "opacity-100" : "opacity-50"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Progress Info */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className={`w-1 h-1 rounded-full transition-all duration-300 ${
                      activePhase === i ? "bg-purple-500 opacity-100 scale-125" : "bg-purple-500/40 opacity-60 scale-100"
                    }`}
                  />
                ))}
              </div>
              <span className="uppercase tracking-wider font-medium">
                AI Analizi Aktif
              </span>
            </div>
            <span className="text-foreground font-mono font-semibold">
              {Math.round(progress)}%
            </span>
          </div>

          {/* Status Messages */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span className="uppercase tracking-widest font-medium">
              Yükleniyor
            </span>
          </div>
        </div>

        {/* Bottom Indicator */}
        <div className="flex items-center gap-3 pt-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent to-border" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" style={{ animationDelay: "0.2s" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-pulse" style={{ animationDelay: "0.4s" }} />
          </div>
          <div className="h-px w-16 bg-gradient-to-l from-transparent to-border" />
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        @keyframes wave {
          0%, 100% {
            transform: scale(1) translateY(0);
            opacity: 0.02;
          }
          50% {
            transform: scale(1.1) translateY(-10px);
            opacity: 0.04;
          }
        }

        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  )
}

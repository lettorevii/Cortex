"use client"

import { useEffect, useState } from "react"
import {
  IconDashboard,
  IconActivityHeartbeat,
  IconCircuitBattery,
} from "@tabler/icons-react"

interface IndustrialLoadingScreenProps {
  onComplete?: () => void
  minDuration?: number
}

export function IndustrialLoadingScreen({ onComplete, minDuration = 1800 }: IndustrialLoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const [fadeOut, setFadeOut] = useState(false)
  const [pulsePhase, setPulsePhase] = useState(0)

  useEffect(() => {
    const startTime = Date.now()
    const duration = minDuration

    // Pulse animation for heartbeat icon
    const pulseInterval = setInterval(() => {
      setPulsePhase(prev => (prev + 1) % 3)
    }, 600)

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime
      // Ease-out cubic for more natural progress
      const rawProgress = (elapsed / duration) * 100
      const easedProgress = rawProgress >= 100
        ? 100
        : 1 - Math.pow(1 - rawProgress / 100, 3) * 100

      setProgress(Math.min(easedProgress, 100))

      if (elapsed >= duration) {
        clearInterval(progressInterval)
        clearInterval(pulseInterval)
        setFadeOut(true)

        setTimeout(() => {
          setIsVisible(false)
          onComplete?.()
        }, 400)
      }
    }, 16)

    return () => {
      clearInterval(progressInterval)
      clearInterval(pulseInterval)
    }
  }, [minDuration, onComplete])

  if (!isVisible) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-400 ease-out ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Industrial Grid Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Hexagonal Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20px 20px, rgba(148, 163, 184, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />

        {/* Circuit-like Lines */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.04]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="circuitPattern"
              x="0"
              y="0"
              width="100"
              height="100"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 10 10 L 30 10 L 40 20 L 40 40 L 60 40 L 70 50 L 90 50"
                stroke="currentColor"
                strokeWidth="0.5"
                fill="none"
                className="text-primary"
              />
              <circle cx="10" cy="10" r="1.5" className="fill-primary" />
              <circle cx="40" cy="20" r="1.5" className="fill-primary" />
              <circle cx="70" cy="50" r="1.5" className="fill-primary" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#circuitPattern)" />
        </svg>

        {/* Animated Data Flow Line */}
        <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-shimmer" />
      </div>

      {/* Loading Content */}
      <div className="relative z-10 flex flex-col items-center gap-10">
        {/* Icon & Title */}
        <div className="flex flex-col items-center gap-6">
          {/* Animated Dashboard Icon */}
          <div className="relative">
            {/* Glow Effect */}
            <div
              className="absolute inset-0 rounded-2xl transition-all duration-600"
              style={{
                background: `radial-gradient(circle at center, rgba(59, 130, 246, ${0.15 + pulsePhase * 0.1}), transparent 70%)`,
                filter: "blur(20px)",
              }}
            />

            {/* Icon Container */}
            <div className="relative bg-card border border-border rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-4">
                {/* Main Dashboard Icon */}
                <IconDashboard
                  className="w-8 h-8 text-primary transition-all duration-600"
                  style={{
                    filter: `drop-shadow(0 0 ${8 + pulsePhase * 4}px rgba(59, 130, 246, 0.5))`,
                  }}
                  strokeWidth={1.5}
                />

                {/* Heartbeat Indicator */}
                <IconActivityHeartbeat
                  className={`w-6 h-6 text-chart-3 transition-all duration-300 ${
                    pulsePhase === 1 ? "scale-110" : pulsePhase === 2 ? "scale-100" : "scale-95"
                  }`}
                  strokeWidth={2}
                />
              </div>
            </div>
          </div>

          {/* Title & Subtitle */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Industrial AI
            </h1>
            <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">
              Sistem Başlatılıyor
            </p>
          </div>
        </div>

        {/* Progress Section */}
        <div className="w-full max-w-md space-y-4">
          {/* Progress Bar */}
          <div className="relative h-2 bg-muted rounded-full overflow-hidden border border-border">
            {/* Progress Fill */}
            <div
              className="absolute inset-y-0 left-0 h-full bg-gradient-to-r from-primary via-primary to-chart-3 rounded-full transition-all duration-75 ease-out"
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

            {/* Circuit Nodes on Progress Bar */}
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
              <IconCircuitBattery className="w-3.5 h-3.5" strokeWidth={2} />
              <span className="uppercase tracking-wider font-medium">
                Veri Akışı Aktif
              </span>
            </div>
            <span className="text-foreground font-mono font-semibold">
              {Math.round(progress)}%
            </span>
          </div>

          {/* Status Messages */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`w-1 h-1 rounded-full bg-primary transition-all duration-300 ${
                    pulsePhase === i ? "opacity-100 scale-125" : "opacity-40 scale-100"
                  }`}
                  style={{
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
            <span className="uppercase tracking-widest font-medium">
              Yükleniyor
            </span>
          </div>
        </div>

        {/* Bottom Tech Indicator */}
        <div className="flex items-center gap-3 pt-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent to-border" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-chart-2 animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-chart-3 animate-pulse" style={{ animationDelay: "0.2s" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-chart-4 animate-pulse" style={{ animationDelay: "0.4s" }} />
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

        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import {
  IconBrandInstagram,
  IconChartLine,
  IconBulb,
} from "@tabler/icons-react"

interface SocialAdLoadingScreenProps {
  onComplete?: () => void
  minDuration?: number
}

export function SocialAdLoadingScreen({ onComplete, minDuration = 1800 }: SocialAdLoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const [fadeOut, setFadeOut] = useState(false)
  const [activeIcon, setActiveIcon] = useState(0)

  useEffect(() => {
    const startTime = Date.now()
    const duration = minDuration

    // Icon rotation animation
    const iconInterval = setInterval(() => {
      setActiveIcon(prev => (prev + 1) % 3)
    }, 450)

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
        clearInterval(iconInterval)
        setFadeOut(true)

        setTimeout(() => {
          setIsVisible(false)
          onComplete?.()
        }, 400)
      }
    }, 16)

    return () => {
      clearInterval(progressInterval)
      clearInterval(iconInterval)
    }
  }, [minDuration, onComplete])

  if (!isVisible) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background transition-opacity duration-400 ease-out ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Social Media Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Modern Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              radial-gradient(circle at 25px 25px, rgba(16, 185, 129, 0.5) 1.5px, transparent 1.5px)
            `,
            backgroundSize: "50px 50px",
          }}
        />

        {/* Animated Gradient Orbs */}
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1.2s" }} />

        {/* Floating Elements */}
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-emerald-500/20 animate-float"
            style={{
              left: `${20 + i * 20}%`,
              top: `${30 + (i % 2) * 30}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${3 + i * 0.5}s`,
            }}
          />
        ))}

        {/* Network Lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="networkPattern"
              x="0"
              y="0"
              width="80"
              height="80"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="20" cy="20" r="1.5" fill="currentColor" className="text-emerald-500" />
              <circle cx="60" cy="60" r="1.5" fill="currentColor" className="text-emerald-500" />
              <line x1="20" y1="20" x2="60" y2="60" stroke="currentColor" strokeWidth="0.5" className="text-emerald-500" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#networkPattern)" />
        </svg>
      </div>

      {/* Loading Content */}
      <div className="relative z-10 flex flex-col items-center gap-10">
        {/* Icon & Title */}
        <div className="flex flex-col items-center gap-6">
          {/* Animated Social Icons */}
          <div className="relative">
            {/* Glow Effect */}
            <div
              className="absolute inset-0 rounded-2xl transition-all duration-500"
              style={{
                background: `radial-gradient(circle at center, rgba(16, 185, 129, ${0.2 + activeIcon * 0.08}), transparent 70%)`,
                filter: "blur(20px)",
              }}
            />

            {/* Icon Container */}
            <div className="relative bg-card border border-border rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3">
                {/* Instagram Icon */}
                <IconBrandInstagram
                  className={`w-7 h-7 text-emerald-500 transition-all duration-500 ${
                    activeIcon === 0 ? "scale-110" : "scale-100 opacity-60"
                  }`}
                  strokeWidth={1.5}
                  style={{
                    filter: activeIcon === 0 ? "drop-shadow(0 0 8px rgba(16, 185, 129, 0.6))" : "none",
                  }}
                />

                {/* Chart Icon */}
                <IconChartLine
                  className={`w-7 h-7 text-teal-500 transition-all duration-500 ${
                    activeIcon === 1 ? "scale-110" : "scale-100 opacity-60"
                  }`}
                  strokeWidth={1.5}
                  style={{
                    filter: activeIcon === 1 ? "drop-shadow(0 0 8px rgba(16, 185, 129, 0.6))" : "none",
                  }}
                />

                {/* Bulb Icon */}
                <IconBulb
                  className={`w-7 h-7 text-emerald-600 transition-all duration-500 ${
                    activeIcon === 2 ? "scale-110" : "scale-100 opacity-60"
                  }`}
                  strokeWidth={1.5}
                  style={{
                    filter: activeIcon === 2 ? "drop-shadow(0 0 8px rgba(16, 185, 129, 0.6))" : "none",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Title & Subtitle */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              SOCIAL AD AI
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
              className="absolute inset-y-0 left-0 h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 rounded-full transition-all duration-75 ease-out"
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
                      activeIcon === i ? "bg-emerald-500 opacity-100 scale-125" : "bg-emerald-500/40 opacity-60 scale-100"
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
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" style={{ animationDelay: "0.2s" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" style={{ animationDelay: "0.4s" }} />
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

        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.2;
          }
          50% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.4;
          }
        }

        .animate-float {
          animation: float 4s ease-in-out infinite;
        }

        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  )
}

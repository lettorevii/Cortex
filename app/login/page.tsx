'use client';

import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const router = useRouter();

  // Check if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token') || getCookie('token');
    if (token) {
      router.push('/select-app');
    }
  }, [router]);

  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Giriş başarısız');
        setLoading(false);
        return;
      }

      // Save token to both localStorage and cookie
      localStorage.setItem('token', data.token);
      document.cookie = `token=${data.token}; path=/; max-age=${7 * 24 * 60 * 60}`; // 7 days
      router.push('/select-app');
      router.refresh();
    } catch (err) {
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover opacity-60"
      >
        <source src="/background.mp4" type="video/mp4" />
      </video>

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

      {/* Noise Texture */}
      <div
        className="absolute inset-0 opacity-[0.015] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="absolute inset-0 z-10 flex items-center justify-center px-4">
        {/* Animated Glow Effect */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-[150px] animate-pulse"
          style={{ animationDuration: '6s' }}
        />

        <div className="relative z-20 w-full max-w-md">
          {/* Logo/Brand Area */}
          <div className="mb-12 text-center animate-fade-in">

            <h1 className="font-display text-5xl font-bold tracking-tight text-white mb-2" style={{ fontFamily: 'system-ui, -apple-system, sans-serif', letterSpacing: '-0.02em' }}>
              CORTEX
            </h1>
          </div>

          {/* Login Card */}
          <div
            className="group relative overflow-hidden rounded-2xl border border-white/5 bg-black/60 p-8 shadow-2xl backdrop-blur-2xl transition-all duration-500"
            style={{
              boxShadow: '0 0 60px rgba(0, 0, 0, 0.8), inset 0 0 60px rgba(255, 255, 255, 0.02)',
            }}
          >
            {/* Grid Pattern Overlay */}
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px',
              }}
            />

            {/* Scan Line Effect */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-50 animate-scan" />

            <form onSubmit={handleSubmit} className="relative space-y-6">
              {/* Email Field */}
              <div className="group/input">
                <label
                  htmlFor="email"
                  className={cn(
                    "mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-200",
                    focused === 'email' ? "text-white/90" : "text-white/40"
                  )}
                >
                  E-posta Adresi
                </label>
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    required
                    className={cn(
                      "w-full border-b bg-transparent px-0 py-3 text-white placeholder-white/30 transition-all duration-300",
                      "focus:outline-none",
                      focused === 'email'
                        ? "border-white/60"
                        : "border-white/10 hover:border-white/20"
                    )}
                    placeholder="ornek@cortex.ai"
                  />
                  <div className={cn(
                    "absolute bottom-0 left-0 h-[1px] transition-all duration-300",
                    focused === 'email' ? "w-full bg-white/80" : "w-0 bg-white/40"
                  )} />
                </div>
              </div>

              {/* Password Field */}
              <div className="group/input">
                <label
                  htmlFor="password"
                  className={cn(
                    "mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-200",
                    focused === 'password' ? "text-white/90" : "text-white/40"
                  )}
                >
                  Erişim Kodu
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    required
                    className={cn(
                      "w-full border-b bg-transparent px-0 py-3 text-white placeholder-white/30 transition-all duration-300",
                      "focus:outline-none",
                      focused === 'password'
                        ? "border-white/60"
                        : "border-white/10 hover:border-white/20"
                    )}
                    placeholder="••••••••••••"
                  />
                  <div className={cn(
                    "absolute bottom-0 left-0 h-[1px] transition-all duration-300",
                    focused === 'password' ? "w-full bg-white/80" : "w-0 bg-white/40"
                  )} />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="animate-shake rounded-xl border border-red-500/30 bg-red-500/10 p-4 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/20">
                      <svg className="h-4 w-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-red-400">{error}</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={cn(
                  "group/btn relative w-full overflow-hidden border border-white/20 bg-white/5 px-6 py-4 font-medium uppercase tracking-[0.2em] text-white transition-all duration-300",
                  "hover:bg-white/10 hover:border-white/40",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  "focus:outline-none"
                )}
              >
                <span className="relative z-10 flex items-center justify-center gap-2 text-sm">
                  {loading ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Doğrulanıyor
                    </>
                  ) : (
                    <>
                      Giriş Yap
                    </>
                  )}
                </span>

                {/* Button Shine Effect */}
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
              </button>

              {/* Footer Links */}
              <div className="flex items-center justify-between pt-4 text-[10px] uppercase tracking-wider">
                <button type="button" className="text-white/30 transition-colors hover:text-white/60">
                  Kodu mu unuttunuz?
                </button>
                <button type="button" className="text-white/30 transition-colors hover:text-white/60">
                  Erişim isteği →
                </button>
              </div>
            </form>
          </div>

          {/* Bottom Text */}
          <p className="mt-8 text-center text-[10px] uppercase tracking-[0.2em] text-white/20">
            by Lettore
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scan {
          0%, 100% {
            transform: translateY(0);
            opacity: 0.5;
          }
          50% {
            transform: translateY(400px);
            opacity: 0;
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }

        .animate-scan {
          animation: scan 3s ease-in-out infinite;
        }

        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
}

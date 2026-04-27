'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  IconBuildingFactory,
  IconUsers,
  IconBrandInstagram,
  IconArrowRight,
  IconSparkles,
} from '@tabler/icons-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const apps = [
  {
    id: 'industrial',
    name: 'Industrial AI',
    description: 'Anomali tespiti, ömür tahmini ve SCADA veri analizi',
    icon: IconBuildingFactory,
    gradient: 'from-blue-500/20 to-blue-600/20',
    iconBg: 'bg-blue-500/10',
    iconColor: 'text-blue-500',
    badgeColor: 'text-blue-600',
    path: '/industrial/dashboard',
    stats: { active: '24 Makine', status: 'Aktif' }
  },
  {
    id: 'hr',
    name: 'HR AI',
    description: 'İnsan kaynakları analizi ve personel takibi',
    icon: IconUsers,
    gradient: 'from-purple-500/20 to-purple-600/20',
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-500',
    badgeColor: 'text-purple-600',
    path: '/hr/dashboard',
    stats: { active: '247 CV', status: 'Aktif' }
  },
  {
    id: 'social',
    name: 'Social Ad AI',
    description: 'Sosyal medya analizi ve reklam optimizasyonu',
    icon: IconBrandInstagram,
    gradient: 'from-emerald-500/20 to-emerald-600/20',
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-500',
    badgeColor: 'text-emerald-600',
    path: '/social-ad/dashboard',
    stats: { active: '18 Kampanya', status: 'Aktif' }
  },
];

export default function SelectAppPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, [router]);

  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return null;
  };

  const handleAppSelect = (path: string) => {
    router.push(path);
  };

  if (!mounted) return null;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.02] dark:opacity-[0.05]"
        style={{
          backgroundImage: `
            linear-gradient(to right, hsl(var(--foreground) / 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--foreground) / 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '4rem 4rem',
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12 space-y-4 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
            CORTEX
          </h1>

          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Yapay zeka destekli iş süreçlerinizi yönetin. Uygulamanızı seçerek başlayın.
          </p>
        </div>

        {/* App Cards Grid */}
        <div className="grid w-full max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-3 px-4">
          {apps.map((app, index) => {
            const Icon = app.icon;
            const isHovered = hoveredId === app.id;

            return (
              <button
                key={app.id}
                onClick={() => handleAppSelect(app.path)}
                onMouseEnter={() => setHoveredId(app.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group text-left"
                style={{
                  animation: `fade-in-up 0.5s ease-out ${index * 0.1}s both`,
                }}
              >
                <Card className={`
                  h-full transition-all duration-300
                  hover:shadow-lg hover:scale-[1.02]
                  border-border/50 hover:border-border
                  bg-gradient-to-br ${app.gradient}
                  relative overflow-hidden
                `}>
                  {/* Hover gradient effect */}
                  <div className={`
                    absolute inset-0 opacity-0 group-hover:opacity-100
                    transition-opacity duration-500 pointer-events-none
                    bg-gradient-to-br ${app.gradient}
                  `} />

                  <CardHeader className="relative space-y-4">
                    {/* Icon and Badge Row */}
                    <div className="flex items-start justify-between">
                      <div className={`
                        p-3 rounded-xl ${app.iconBg}
                        transition-all duration-300
                        group-hover:scale-110 group-hover:shadow-lg
                      `}>
                        <Icon
                          className={`size-7 ${app.iconColor}`}
                          strokeWidth={1.5}
                        />
                      </div>

                      <Badge
                        variant="outline"
                        className={`${app.badgeColor} border-current/20 bg-background/50`}
                      >
                        {app.stats.status}
                      </Badge>
                    </div>

                    {/* Title and Description */}
                    <div className="space-y-2">
                      <CardTitle className="text-xl font-semibold">
                        {app.name}
                      </CardTitle>
                      <CardDescription className="text-sm leading-relaxed">
                        {app.description}
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="relative">
                    {/* Stats */}
                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <span className="text-sm font-medium text-muted-foreground">
                        {app.stats.active}
                      </span>

                      <div className={`
                        flex items-center gap-1.5 text-sm font-medium ${app.iconColor}
                        transition-transform duration-300
                        group-hover:translate-x-1
                      `}>
                        <span>Başla</span>
                        <IconArrowRight className="size-4" strokeWidth={2} />
                      </div>
                    </div>
                  </CardContent>

                  {/* Shine effect on hover */}
                  <div className="
                    absolute inset-0 opacity-0 group-hover:opacity-100
                    transition-opacity duration-700
                    bg-gradient-to-r from-transparent via-white/5 to-transparent
                    -translate-x-full group-hover:translate-x-full
                    pointer-events-none
                  " style={{ transition: 'transform 0.7s, opacity 0.7s' }} />
                </Card>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center space-y-2">
          <p className="text-xs text-muted-foreground/50 uppercase tracking-wider">
            Powered by Lettore
          </p>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes fade-in {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes fade-in-up {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-fade-in {
            animation: fade-in 0.6s ease-out;
          }
        `
      }} />
    </div>
  );
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { IconCircleCheckFilled, IconAlertTriangle } from "@tabler/icons-react"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import { Badge } from "@/components/ui/badge"

export const description = "Motor ekipman izleme grafiği"

// 5 motor için örnek veriler
const motors = [
  {
    id: "MTR-001",
    name: "Motor 1",
    status: "normal",
    rpm: 1479.6,
    temperature: 64.6,
    vibration: 1.36,
    health_score: 100.0,
    last_fault: "voltage_unbalance",
    anomaly: false
  },
  {
    id: "MTR-002",
    name: "Motor 2",
    status: "normal",
    rpm: 1482.3,
    temperature: 62.8,
    vibration: 1.42,
    health_score: 98.5,
    last_fault: "none",
    anomaly: false
  },
  {
    id: "MTR-003",
    name: "Motor 3",
    status: "warning",
    rpm: 1475.2,
    temperature: 71.3,
    vibration: 2.15,
    health_score: 85.2,
    last_fault: "bearing_wear",
    anomaly: true
  },
  {
    id: "MTR-004",
    name: "Motor 4",
    status: "normal",
    rpm: 1480.1,
    temperature: 65.4,
    vibration: 1.38,
    health_score: 99.2,
    last_fault: "none",
    anomaly: false
  },
  {
    id: "MTR-005",
    name: "Motor 5",
    status: "normal",
    rpm: 1478.9,
    temperature: 63.7,
    vibration: 1.45,
    health_score: 97.8,
    last_fault: "voltage_unbalance",
    anomaly: false
  }
]

// Günlük motor verileri (son 24 saat, her saat) - Daha hassas dalgalanmalar
const chartData = [
  { time: "00:00", rpm: 1478.2, temperature: 62.3, vibration: 1.42, current: 44.5, power: 23.7 },
  { time: "01:00", rpm: 1479.5, temperature: 63.1, vibration: 1.38, current: 45.2, power: 24.1 },
  { time: "02:00", rpm: 1477.8, temperature: 64.2, vibration: 1.45, current: 44.8, power: 23.9 },
  { time: "03:00", rpm: 1480.3, temperature: 65.4, vibration: 1.41, current: 46.1, power: 24.5 },
  { time: "04:00", rpm: 1481.1, temperature: 66.7, vibration: 1.48, current: 46.8, power: 25.2 },
  { time: "05:00", rpm: 1479.6, temperature: 67.2, vibration: 1.52, current: 47.2, power: 25.8 },
  { time: "06:00", rpm: 1478.4, temperature: 68.5, vibration: 1.58, current: 48.1, power: 26.3 },
  { time: "07:00", rpm: 1480.7, temperature: 69.8, vibration: 1.63, current: 49.3, power: 27.1 },
  { time: "08:00", rpm: 1482.3, temperature: 70.9, vibration: 1.71, current: 50.2, power: 27.8 },
  { time: "09:00", rpm: 1481.5, temperature: 71.5, vibration: 1.78, current: 51.1, power: 28.4 },
  { time: "10:00", rpm: 1479.8, temperature: 72.1, vibration: 1.82, current: 51.8, power: 28.9 },
  { time: "11:00", rpm: 1480.2, temperature: 71.8, vibration: 1.79, current: 51.5, power: 28.6 },
  { time: "12:00", rpm: 1478.9, temperature: 70.6, vibration: 1.73, current: 50.7, power: 28.1 },
  { time: "13:00", rpm: 1479.4, temperature: 69.4, vibration: 1.68, current: 49.8, power: 27.5 },
  { time: "14:00", rpm: 1481.2, temperature: 68.2, vibration: 1.61, current: 48.9, power: 26.9 },
  { time: "15:00", rpm: 1480.6, temperature: 67.3, vibration: 1.55, current: 47.8, power: 26.2 },
  { time: "16:00", rpm: 1479.3, temperature: 66.1, vibration: 1.49, current: 46.9, power: 25.6 },
  { time: "17:00", rpm: 1478.7, temperature: 65.2, vibration: 1.44, current: 46.2, power: 25.1 },
  { time: "18:00", rpm: 1480.1, temperature: 64.5, vibration: 1.40, current: 45.5, power: 24.6 },
  { time: "19:00", rpm: 1481.4, temperature: 63.8, vibration: 1.37, current: 45.1, power: 24.2 },
  { time: "20:00", rpm: 1479.7, temperature: 64.3, vibration: 1.39, current: 45.3, power: 24.4 },
  { time: "21:00", rpm: 1480.5, temperature: 65.1, vibration: 1.43, current: 45.9, power: 24.8 },
  { time: "22:00", rpm: 1478.6, temperature: 66.2, vibration: 1.47, current: 46.5, power: 25.3 },
  { time: "23:00", rpm: 1479.2, temperature: 65.7, vibration: 1.45, current: 46.1, power: 25.0 },
]

const chartConfig = {
  rpm: {
    label: "RPM",
    color: "#3b82f6",
  },
  temperature: {
    label: "Sıcaklık (°C)",
    color: "#60a5fa",
  },
  vibration: {
    label: "Titreşim (mm/s)",
    color: "#2563eb",
  },
  current: {
    label: "Akım (A)",
    color: "#1d4ed8",
  },
  power: {
    label: "Güç (kW)",
    color: "#1e40af",
  },
} satisfies ChartConfig

export function ChartAreaInteractive() {
  const isMobile = useIsMobile()
  const router = useRouter()
  const [timeRange, setTimeRange] = React.useState("24h")
  const [metric, setMetric] = React.useState("all")

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("6h")
    }
  }, [isMobile])

  const filteredData = React.useMemo(() => {
    let hours = 24
    if (timeRange === "12h") {
      hours = 12
    } else if (timeRange === "6h") {
      hours = 6
    }
    return chartData.slice(-hours)
  }, [timeRange])

  // Metrik bazlı görünüm ayarları
  const getMetricConfig = () => {
    switch (metric) {
      case "rpm":
        return {
          dataKeys: ["rpm"],
          yAxisDomain: [1475, 1485] as [number, number]
        }
      case "temperature":
        return {
          dataKeys: ["temperature"],
          yAxisDomain: [60, 75] as [number, number]
        }
      case "vibration":
        return {
          dataKeys: ["vibration"],
          yAxisDomain: [1.3, 1.9] as [number, number]
        }
      case "current":
        return {
          dataKeys: ["current"],
          yAxisDomain: [44, 52] as [number, number]
        }
      case "power":
        return {
          dataKeys: ["power"],
          yAxisDomain: [23, 29] as [number, number]
        }
      default:
        return {
          dataKeys: ["rpm", "temperature", "vibration", "current", "power"],
          yAxisDomain: undefined
        }
    }
  }

  const metricConfig = getMetricConfig()

  return (
    <div className="grid gap-4">
      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Ekipman İzleme</CardTitle>
          <CardDescription>
            <span className="hidden @[540px]/card:block">
              Son 24 saatlik motor performansı
            </span>
            <span className="@[540px]/card:hidden">Son 24 saat</span>
          </CardDescription>
          <CardAction className="flex flex-col gap-2 @[767px]/card:flex-row">
            {/* Metrik Seçici */}
            <ToggleGroup
              type="single"
              value={metric}
              onValueChange={setMetric}
              variant="outline"
              className="hidden *:data-[slot=toggle-group-item]:!px-3 @[767px]/card:flex"
            >
              <ToggleGroupItem value="all">Tümü</ToggleGroupItem>
              <ToggleGroupItem value="rpm">RPM</ToggleGroupItem>
              <ToggleGroupItem value="temperature">Sıcaklık</ToggleGroupItem>
              <ToggleGroupItem value="vibration">Titreşim</ToggleGroupItem>
              <ToggleGroupItem value="current">Akım</ToggleGroupItem>
              <ToggleGroupItem value="power">Güç</ToggleGroupItem>
            </ToggleGroup>

            {/* Mobil için metrik seçici */}
            <Select value={metric} onValueChange={setMetric}>
              <SelectTrigger
                className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
                size="sm"
                aria-label="Metrik seç"
              >
                <SelectValue placeholder="Tümü" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="all" className="rounded-lg">Tümü</SelectItem>
                <SelectItem value="rpm" className="rounded-lg">RPM</SelectItem>
                <SelectItem value="temperature" className="rounded-lg">Sıcaklık</SelectItem>
                <SelectItem value="vibration" className="rounded-lg">Titreşim</SelectItem>
                <SelectItem value="current" className="rounded-lg">Akım</SelectItem>
                <SelectItem value="power" className="rounded-lg">Güç</SelectItem>
              </SelectContent>
            </Select>

            {/* Zaman Aralığı Seçici */}
            <ToggleGroup
              type="single"
              value={timeRange}
              onValueChange={setTimeRange}
              variant="outline"
              className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
            >
              <ToggleGroupItem value="24h">24h</ToggleGroupItem>
              <ToggleGroupItem value="12h">12h</ToggleGroupItem>
              <ToggleGroupItem value="6h">6h</ToggleGroupItem>
            </ToggleGroup>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger
                className="flex w-32 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
                size="sm"
                aria-label="Zaman aralığı seç"
              >
                <SelectValue placeholder="24h" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="24h" className="rounded-lg">24 Saat</SelectItem>
                <SelectItem value="12h" className="rounded-lg">12 Saat</SelectItem>
                <SelectItem value="6h" className="rounded-lg">6 Saat</SelectItem>
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="fillRpm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-rpm)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-rpm)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillTemperature" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-temperature)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-temperature)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillVibration" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-vibration)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-vibration)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillCurrent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-current)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-current)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillPower" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-power)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-power)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="time"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />

              {/* Tüm metrikleri göster veya seçili metriği göster */}
              {metricConfig.dataKeys.includes("rpm") && (
                <Area
                  dataKey="rpm"
                  type="monotone"
                  fill="url(#fillRpm)"
                  stroke="var(--color-rpm)"
                  strokeWidth={2}
                  dot={false}
                />
              )}
              {metricConfig.dataKeys.includes("temperature") && (
                <Area
                  dataKey="temperature"
                  type="monotone"
                  fill="url(#fillTemperature)"
                  stroke="var(--color-temperature)"
                  strokeWidth={2}
                  dot={false}
                />
              )}
              {metricConfig.dataKeys.includes("vibration") && (
                <Area
                  dataKey="vibration"
                  type="monotone"
                  fill="url(#fillVibration)"
                  stroke="var(--color-vibration)"
                  strokeWidth={2}
                  dot={false}
                />
              )}
              {metricConfig.dataKeys.includes("current") && (
                <Area
                  dataKey="current"
                  type="monotone"
                  fill="url(#fillCurrent)"
                  stroke="var(--color-current)"
                  strokeWidth={2}
                  dot={false}
                />
              )}
              {metricConfig.dataKeys.includes("power") && (
                <Area
                  dataKey="power"
                  type="monotone"
                  fill="url(#fillPower)"
                  stroke="var(--color-power)"
                  strokeWidth={2}
                  dot={false}
                />
              )}
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Motor Listesi */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {motors.map((motor) => (
          <Card
            key={motor.id}
            className="relative cursor-pointer transition-all hover:shadow-lg hover:scale-105"
            onClick={() => router.push(`/industrial/motor/${motor.id}`)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">
                  {motor.name}
                </CardTitle>
                {motor.anomaly ? (
                  <IconAlertTriangle className="size-5 text-orange-500" />
                ) : (
                  <IconCircleCheckFilled className="size-5 fill-green-500 dark:fill-green-400" />
                )}
              </div>
              <CardDescription className="text-xs">
                {motor.id}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Durum</span>
                <Badge variant={motor.anomaly ? "destructive" : "outline"} className="text-xs">
                  {motor.anomaly ? "Anomali" : "Normal"}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">RPM</span>
                <span className="font-medium">{motor.rpm.toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Sıcaklık</span>
                <span className="font-medium">{motor.temperature.toFixed(1)}°C</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Titreşim</span>
                <span className="font-medium">{motor.vibration.toFixed(2)} mm/s</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Sağlık</span>
                <span className="font-medium">{motor.health_score.toFixed(1)}%</span>
              </div>
              {motor.last_fault !== "none" && (
                <div className="pt-2 border-t">
                  <div className="text-xs text-muted-foreground">Son Hata</div>
                  <Badge variant="outline" className="mt-1 text-xs">
                    {motor.last_fault}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

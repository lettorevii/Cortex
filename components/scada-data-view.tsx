"use client"

import { useState, useEffect } from "react"
import {
  IconActivity,
  IconBolt,
  IconTemperature,
  IconGauge,
  IconChartLine,
  IconAlertTriangle,
  IconCircleCheckFilled,
  IconClock,
  IconDatabase,
  IconRefresh
} from "@tabler/icons-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

// SCADA veri tipleri
interface ScadaRealtimeData {
  motor_id: string
  motor_name: string
  status: "running" | "stopped" | "warning" | "error"
  rpm: number
  temperature: number
  vibration: number
  current: number
  voltage: number
  power: number
  efficiency: number
  load: number
  health_score: number
  last_update: string
}

// Gerçek zamanlı motor verileri
const realtimeMotorData: ScadaRealtimeData[] = [
  {
    motor_id: "MTR-001",
    motor_name: "Ana Pompa Motoru",
    status: "running",
    rpm: 1479.6,
    temperature: 64.6,
    vibration: 1.36,
    current: 44.5,
    voltage: 388.0,
    power: 23.7,
    efficiency: 90.5,
    load: 57.1,
    health_score: 100.0,
    last_update: "2 saniye önce"
  },
  {
    motor_id: "MTR-002",
    motor_name: "Kompresör Motoru",
    status: "running",
    rpm: 1482.3,
    temperature: 62.8,
    vibration: 1.42,
    current: 45.2,
    voltage: 387.5,
    power: 24.1,
    efficiency: 91.2,
    load: 62.3,
    health_score: 98.5,
    last_update: "1 saniye önce"
  },
  {
    motor_id: "MTR-003",
    motor_name: "Fan Motoru",
    status: "warning",
    rpm: 1475.2,
    temperature: 71.3,
    vibration: 2.15,
    current: 48.1,
    voltage: 386.2,
    power: 26.3,
    efficiency: 85.2,
    load: 78.4,
    health_score: 85.2,
    last_update: "3 saniye önce"
  },
  {
    motor_id: "MTR-004",
    motor_name: "Konveyör Motoru",
    status: "running",
    rpm: 1480.1,
    temperature: 65.4,
    vibration: 1.38,
    current: 46.2,
    voltage: 387.8,
    power: 25.1,
    efficiency: 89.8,
    load: 65.7,
    health_score: 99.2,
    last_update: "2 saniye önce"
  },
  {
    motor_id: "MTR-005",
    motor_name: "Yardımcı Pompa",
    status: "running",
    rpm: 1478.9,
    temperature: 63.7,
    vibration: 1.45,
    current: 45.1,
    voltage: 388.2,
    power: 24.2,
    efficiency: 90.1,
    load: 58.9,
    health_score: 97.8,
    last_update: "1 saniye önce"
  },
  {
    motor_id: "MTR-006",
    motor_name: "Soğutma Fanı",
    status: "stopped",
    rpm: 0,
    temperature: 28.5,
    vibration: 0,
    current: 0,
    voltage: 0,
    power: 0,
    efficiency: 0,
    load: 0,
    health_score: 100.0,
    last_update: "5 dakika önce"
  }
]

// Sistem özet verileri
const systemSummary = {
  total_motors: 6,
  running_motors: 5,
  stopped_motors: 1,
  warning_motors: 1,
  error_motors: 0,
  total_power: 123.4,
  avg_efficiency: 89.3,
  avg_health: 96.8,
  data_points_today: 28456,
  last_sync: "2 saniye önce"
}

// Güç tüketimi trend verileri (son 24 saat)
const powerTrendData = [
  { time: "00:00", power: 118.5, efficiency: 88.2 },
  { time: "02:00", power: 115.3, efficiency: 87.8 },
  { time: "04:00", power: 112.7, efficiency: 88.5 },
  { time: "06:00", power: 125.8, efficiency: 89.1 },
  { time: "08:00", power: 132.4, efficiency: 90.2 },
  { time: "10:00", power: 128.9, efficiency: 89.8 },
  { time: "12:00", power: 126.3, efficiency: 89.5 },
  { time: "14:00", power: 130.1, efficiency: 90.1 },
  { time: "16:00", power: 127.6, efficiency: 89.7 },
  { time: "18:00", power: 124.2, efficiency: 89.3 },
  { time: "20:00", power: 121.8, efficiency: 88.9 },
  { time: "22:00", power: 119.4, efficiency: 88.6 },
  { time: "23:59", power: 123.4, efficiency: 89.3 }
]

// Sıcaklık dağılımı
const temperatureDistribution = [
  { range: "20-40°C", count: 1 },
  { range: "40-60°C", count: 0 },
  { range: "60-70°C", count: 4 },
  { range: "70-80°C", count: 1 },
  { range: "80+°C", count: 0 }
]

// Alarm geçmişi
const recentAlarms = [
  {
    id: 1,
    motor_id: "MTR-003",
    motor_name: "Fan Motoru",
    type: "warning",
    message: "Yüksek titreşim seviyesi tespit edildi",
    value: "2.15 mm/s",
    threshold: "2.0 mm/s",
    timestamp: "3 dakika önce"
  },
  {
    id: 2,
    motor_id: "MTR-003",
    motor_name: "Fan Motoru",
    type: "warning",
    message: "Sıcaklık eşik değerini aştı",
    value: "71.3°C",
    threshold: "70°C",
    timestamp: "8 dakika önce"
  },
  {
    id: 3,
    motor_id: "MTR-001",
    motor_name: "Ana Pompa Motoru",
    type: "info",
    message: "Voltaj dengesizliği düzeltildi",
    value: "388.0V",
    threshold: "380-400V",
    timestamp: "25 dakika önce"
  }
]

export function ScadaDataView() {
  const [selectedTab, setSelectedTab] = useState("overview")
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SCADA Verileri</h1>
          <p className="text-muted-foreground mt-1">
            Gerçek zamanlı sistem izleme ve veri analizi
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <IconRefresh className={`size-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Yenile
        </Button>
      </div>

      {/* Sistem Özeti Kartları */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Motor</CardTitle>
            <IconActivity className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemSummary.total_motors}</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline" className="text-xs">
                <IconCircleCheckFilled className="size-3 mr-1 fill-green-500" />
                {systemSummary.running_motors} Çalışıyor
              </Badge>
              {systemSummary.warning_motors > 0 && (
                <Badge variant="outline" className="text-xs">
                  <IconAlertTriangle className="size-3 mr-1 text-orange-500" />
                  {systemSummary.warning_motors} Uyarı
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Güç</CardTitle>
            <IconBolt className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemSummary.total_power} kW</div>
            <p className="text-xs text-muted-foreground mt-2">
              Ortalama verimlilik: {systemSummary.avg_efficiency}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sistem Sağlığı</CardTitle>
            <IconChartLine className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemSummary.avg_health}%</div>
            <Progress value={systemSummary.avg_health} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Veri Noktası</CardTitle>
            <IconDatabase className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemSummary.data_points_today.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Bugün toplanan veri
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Ana İçerik Tabları */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="motors">Motor Detayları</TabsTrigger>
          <TabsTrigger value="trends">Trendler</TabsTrigger>
          <TabsTrigger value="alarms">Alarmlar</TabsTrigger>
        </TabsList>

        {/* Genel Bakış */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Güç Tüketimi Grafiği */}
            <Card className="col-span-2 lg:col-span-1">
              <CardHeader>
                <CardTitle>Güç Tüketimi (24 Saat)</CardTitle>
                <CardDescription>Toplam güç tüketimi ve verimlilik trendi</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    power: { label: "Güç (kW)", color: "#3b82f6" },
                    efficiency: { label: "Verimlilik (%)", color: "#10b981" }
                  }}
                  className="h-[300px]"
                >
                  <LineChart data={powerTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="power"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="efficiency"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Sıcaklık Dağılımı */}
            <Card className="col-span-2 lg:col-span-1">
              <CardHeader>
                <CardTitle>Sıcaklık Dağılımı</CardTitle>
                <CardDescription>Motor sıcaklık aralıkları</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    count: { label: "Motor Sayısı", color: "#f59e0b" }
                  }}
                  className="h-[300px]"
                >
                  <BarChart data={temperatureDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="range" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Son Alarmlar */}
          <Card>
            <CardHeader>
              <CardTitle>Son Alarmlar</CardTitle>
              <CardDescription>Sistem uyarıları ve bildirimler</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentAlarms.map((alarm) => (
                  <div
                    key={alarm.id}
                    className="flex items-start gap-4 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="mt-0.5">
                      {alarm.type === "warning" && (
                        <IconAlertTriangle className="size-5 text-orange-500" />
                      )}
                      {alarm.type === "info" && (
                        <IconCircleCheckFilled className="size-5 fill-blue-500" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{alarm.motor_name}</p>
                        <span className="text-xs text-muted-foreground">{alarm.timestamp}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{alarm.message}</p>
                      <div className="flex items-center gap-4 text-xs">
                        <span>Değer: <span className="font-medium">{alarm.value}</span></span>
                        <span>Eşik: <span className="font-medium">{alarm.threshold}</span></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Motor Detayları */}
        <TabsContent value="motors" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {realtimeMotorData.map((motor) => (
              <Card
                key={motor.motor_id}
                className={`relative ${
                  motor.status === "warning" ? "border-orange-500/50" :
                  motor.status === "error" ? "border-red-500/50" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{motor.motor_name}</CardTitle>
                      <CardDescription className="text-xs">{motor.motor_id}</CardDescription>
                    </div>
                    <Badge
                      variant={
                        motor.status === "running" ? "outline" :
                        motor.status === "warning" ? "destructive" :
                        motor.status === "stopped" ? "secondary" : "destructive"
                      }
                      className="text-xs"
                    >
                      {motor.status === "running" && <IconCircleCheckFilled className="size-3 mr-1 fill-green-500" />}
                      {motor.status === "warning" && <IconAlertTriangle className="size-3 mr-1" />}
                      {motor.status === "running" ? "Çalışıyor" :
                       motor.status === "warning" ? "Uyarı" :
                       motor.status === "stopped" ? "Durduruldu" : "Hata"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <IconGauge className="size-3" />
                        <span className="text-xs">RPM</span>
                      </div>
                      <p className="font-medium">{motor.rpm.toFixed(1)}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <IconTemperature className="size-3" />
                        <span className="text-xs">Sıcaklık</span>
                      </div>
                      <p className="font-medium">{motor.temperature.toFixed(1)}°C</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <IconActivity className="size-3" />
                        <span className="text-xs">Titreşim</span>
                      </div>
                      <p className="font-medium">{motor.vibration.toFixed(2)} mm/s</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <IconBolt className="size-3" />
                        <span className="text-xs">Güç</span>
                      </div>
                      <p className="font-medium">{motor.power.toFixed(1)} kW</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Akım</span>
                      <span className="font-medium">{motor.current.toFixed(1)} A</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Voltaj</span>
                      <span className="font-medium">{motor.voltage.toFixed(1)} V</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Verimlilik</span>
                      <span className="font-medium">{motor.efficiency.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Yük</span>
                      <span className="font-medium">{motor.load.toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="space-y-1 pt-2 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Sağlık Skoru</span>
                      <span className="font-medium">{motor.health_score.toFixed(1)}%</span>
                    </div>
                    <Progress value={motor.health_score} className="h-1.5" />
                  </div>

                  <div className="flex items-center gap-1 text-xs text-muted-foreground pt-2 border-t">
                    <IconClock className="size-3" />
                    <span>Güncelleme: {motor.last_update}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Trendler */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Güç ve Verimlilik Trendi</CardTitle>
              <CardDescription>Son 24 saatlik detaylı analiz</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  power: { label: "Güç (kW)", color: "#3b82f6" },
                  efficiency: { label: "Verimlilik (%)", color: "#10b981" }
                }}
                className="h-[400px]"
              >
                <AreaChart data={powerTrendData}>
                  <defs>
                    <linearGradient id="fillPower" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="fillEfficiency" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="power"
                    stroke="#3b82f6"
                    fill="url(#fillPower)"
                    strokeWidth={2}
                  />
                  <Area
                    yAxisId="right"
                    type="monotone"
                    dataKey="efficiency"
                    stroke="#10b981"
                    fill="url(#fillEfficiency)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alarmlar */}
        <TabsContent value="alarms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Alarm Geçmişi</CardTitle>
              <CardDescription>Tüm sistem uyarıları ve bildirimleri</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentAlarms.map((alarm) => (
                  <div
                    key={alarm.id}
                    className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="mt-0.5">
                      {alarm.type === "warning" && (
                        <IconAlertTriangle className="size-6 text-orange-500" />
                      )}
                      {alarm.type === "info" && (
                        <IconCircleCheckFilled className="size-6 fill-blue-500" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{alarm.motor_name}</p>
                          <p className="text-sm text-muted-foreground">{alarm.motor_id}</p>
                        </div>
                        <Badge variant={alarm.type === "warning" ? "destructive" : "outline"}>
                          {alarm.type === "warning" ? "Uyarı" : "Bilgi"}
                        </Badge>
                      </div>
                      <p className="text-sm">{alarm.message}</p>
                      <div className="flex items-center gap-6 text-sm">
                        <div>
                          <span className="text-muted-foreground">Ölçülen Değer: </span>
                          <span className="font-medium">{alarm.value}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Eşik Değer: </span>
                          <span className="font-medium">{alarm.threshold}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <IconClock className="size-3" />
                        <span>{alarm.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

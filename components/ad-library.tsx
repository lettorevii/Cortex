"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  IconSearch,
  IconFilter,
  IconHeart,
  IconShare,
  IconEye,
  IconClick,
  IconTrendingUp,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandYoutube,
  IconVideo,
  IconPhoto,
  IconFileText,
  IconStar,
  IconDownload
} from "@tabler/icons-react"
import { cn } from "@/lib/utils"

interface Ad {
  id: string
  title: string
  brand: string
  platform: "facebook" | "instagram" | "twitter" | "linkedin" | "youtube"
  type: "image" | "video" | "carousel" | "text"
  imageUrl: string
  description: string
  cta: string
  metrics: {
    impressions: number
    clicks: number
    engagement: number
    ctr: number
  }
  tags: string[]
  date: string
  rating: number
}

const mockAds: Ad[] = [
  {
    id: "1",
    title: "Yaz İndirimi Kampanyası",
    brand: "Fashion Store",
    platform: "instagram",
    type: "image",
    imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop",
    description: "Tüm yaz koleksiyonunda %50'ye varan indirimler! Kaçırmayın!",
    cta: "Hemen Alışverişe Başla",
    metrics: {
      impressions: 125000,
      clicks: 8500,
      engagement: 12000,
      ctr: 6.8
    },
    tags: ["İndirim", "Moda", "Yaz"],
    date: "2024-03-15",
    rating: 4.5
  },
  {
    id: "2",
    title: "Yeni Ürün Lansmanı",
    brand: "Tech Gadgets",
    platform: "facebook",
    type: "video",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop",
    description: "Geleceğin teknolojisi şimdi burada. Yeni akıllı kulaklığımızı keşfedin.",
    cta: "Ön Sipariş Ver",
    metrics: {
      impressions: 250000,
      clicks: 15000,
      engagement: 28000,
      ctr: 6.0
    },
    tags: ["Teknoloji", "Yeni Ürün", "Kulaklık"],
    date: "2024-03-18",
    rating: 4.8
  },
  {
    id: "3",
    title: "Fitness Challenge",
    brand: "Gym Pro",
    platform: "instagram",
    type: "carousel",
    imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=600&fit=crop",
    description: "30 günlük fitness challenge'a katıl, hediyeler kazan!",
    cta: "Hemen Katıl",
    metrics: {
      impressions: 180000,
      clicks: 12000,
      engagement: 22000,
      ctr: 6.7
    },
    tags: ["Fitness", "Challenge", "Sağlık"],
    date: "2024-03-20",
    rating: 4.3
  },
  {
    id: "4",
    title: "B2B Çözümler",
    brand: "Business Solutions",
    platform: "linkedin",
    type: "image",
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop",
    description: "İşletmenizi dijitalleştirin. Ücretsiz demo için başvurun.",
    cta: "Demo Talep Et",
    metrics: {
      impressions: 95000,
      clicks: 7200,
      engagement: 8500,
      ctr: 7.6
    },
    tags: ["B2B", "Dijital", "Çözüm"],
    date: "2024-03-22",
    rating: 4.6
  },
  {
    id: "5",
    title: "Organik Gıda Kampanyası",
    brand: "Healthy Foods",
    platform: "facebook",
    type: "video",
    imageUrl: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=800&h=600&fit=crop",
    description: "Doğal ve organik ürünlerle sağlıklı yaşam. İlk siparişte %20 indirim!",
    cta: "Keşfet",
    metrics: {
      impressions: 210000,
      clicks: 14500,
      engagement: 19000,
      ctr: 6.9
    },
    tags: ["Organik", "Gıda", "Sağlık"],
    date: "2024-03-25",
    rating: 4.7
  },
  {
    id: "6",
    title: "Eğitim Platformu",
    brand: "Learn Online",
    platform: "youtube",
    type: "video",
    imageUrl: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&h=600&fit=crop",
    description: "1000+ online kurs ile kariyerinizi geliştirin. İlk ay ücretsiz!",
    cta: "Ücretsiz Dene",
    metrics: {
      impressions: 320000,
      clicks: 22000,
      engagement: 35000,
      ctr: 6.9
    },
    tags: ["Eğitim", "Online", "Kurs"],
    date: "2024-03-28",
    rating: 4.9
  },
  {
    id: "7",
    title: "Seyahat Fırsatları",
    brand: "Travel Agency",
    platform: "instagram",
    type: "carousel",
    imageUrl: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop",
    description: "Erken rezervasyon fırsatları! Rüya tatilleriniz için şimdi rezervasyon yapın.",
    cta: "Fırsatları Gör",
    metrics: {
      impressions: 275000,
      clicks: 18500,
      engagement: 31000,
      ctr: 6.7
    },
    tags: ["Seyahat", "Tatil", "Fırsat"],
    date: "2024-03-30",
    rating: 4.4
  },
  {
    id: "8",
    title: "Sürdürülebilir Moda",
    brand: "Eco Fashion",
    platform: "instagram",
    type: "image",
    imageUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop",
    description: "Çevre dostu, sürdürülebilir moda. Geleceğe yatırım yapın.",
    cta: "Koleksiyonu İncele",
    metrics: {
      impressions: 165000,
      clicks: 11000,
      engagement: 16500,
      ctr: 6.7
    },
    tags: ["Sürdürülebilir", "Moda", "Çevre"],
    date: "2024-04-02",
    rating: 4.6
  },
  {
    id: "9",
    title: "Finans Uygulaması",
    brand: "FinTech App",
    platform: "twitter",
    type: "video",
    imageUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=600&fit=crop",
    description: "Paranızı akıllıca yönetin. Yatırım yapmaya bugün başlayın!",
    cta: "Uygulamayı İndir",
    metrics: {
      impressions: 145000,
      clicks: 9800,
      engagement: 13200,
      ctr: 6.8
    },
    tags: ["Finans", "Uygulama", "Yatırım"],
    date: "2024-04-05",
    rating: 4.5
  },
  {
    id: "10",
    title: "Ev Dekorasyonu",
    brand: "Home Decor",
    platform: "facebook",
    type: "carousel",
    imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&h=600&fit=crop",
    description: "Evinizi yenileyin! Modern dekorasyon ürünlerinde özel indirimler.",
    cta: "Alışverişe Başla",
    metrics: {
      impressions: 195000,
      clicks: 13500,
      engagement: 18000,
      ctr: 6.9
    },
    tags: ["Dekorasyon", "Ev", "İndirim"],
    date: "2024-04-08",
    rating: 4.7
  },
  {
    id: "11",
    title: "Oyun Konsolu Lansmanı",
    brand: "Gaming World",
    platform: "youtube",
    type: "video",
    imageUrl: "https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=800&h=600&fit=crop",
    description: "Yeni nesil oyun deneyimi! Ön siparişler başladı.",
    cta: "Ön Sipariş Ver",
    metrics: {
      impressions: 380000,
      clicks: 28000,
      engagement: 45000,
      ctr: 7.4
    },
    tags: ["Oyun", "Konsol", "Teknoloji"],
    date: "2024-04-10",
    rating: 4.9
  },
  {
    id: "12",
    title: "Kahve Aboneliği",
    brand: "Coffee Club",
    platform: "instagram",
    type: "image",
    imageUrl: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&h=600&fit=crop",
    description: "Her ay kapınıza özel kahveler. İlk kutu hediye!",
    cta: "Abone Ol",
    metrics: {
      impressions: 155000,
      clicks: 10500,
      engagement: 14500,
      ctr: 6.8
    },
    tags: ["Kahve", "Abonelik", "Premium"],
    date: "2024-04-12",
    rating: 4.6
  }
]

const platformIcons = {
  facebook: IconBrandFacebook,
  instagram: IconBrandInstagram,
  twitter: IconBrandTwitter,
  linkedin: IconBrandLinkedin,
  youtube: IconBrandYoutube
}

const typeIcons = {
  image: IconPhoto,
  video: IconVideo,
  carousel: IconFileText,
  text: IconFileText
}

export function AdLibrary() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")

  const filteredAds = mockAds.filter(ad => {
    const matchesSearch = ad.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ad.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ad.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesPlatform = selectedPlatform === "all" || ad.platform === selectedPlatform
    const matchesType = selectedType === "all" || ad.type === selectedType
    return matchesSearch && matchesPlatform && matchesType
  })

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
    if (num >= 1000) return (num / 1000).toFixed(1) + "K"
    return num.toString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reklam Kütüphanesi</h1>
        <p className="text-muted-foreground mt-2">
          Başarılı reklam kampanyalarını inceleyin ve ilham alın
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="relative">
                <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Reklam, marka veya etiket ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Tabs value={selectedPlatform} onValueChange={setSelectedPlatform}>
                <TabsList>
                  <TabsTrigger value="all">Tümü</TabsTrigger>
                  <TabsTrigger value="facebook">Facebook</TabsTrigger>
                  <TabsTrigger value="instagram">Instagram</TabsTrigger>
                  <TabsTrigger value="linkedin">LinkedIn</TabsTrigger>
                  <TabsTrigger value="youtube">YouTube</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              variant={selectedType === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("all")}
            >
              Tümü
            </Button>
            <Button
              variant={selectedType === "image" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("image")}
            >
              <IconPhoto className="h-4 w-4 mr-2" />
              Görsel
            </Button>
            <Button
              variant={selectedType === "video" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("video")}
            >
              <IconVideo className="h-4 w-4 mr-2" />
              Video
            </Button>
            <Button
              variant={selectedType === "carousel" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("carousel")}
            >
              <IconFileText className="h-4 w-4 mr-2" />
              Carousel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredAds.length} reklam bulundu
        </p>
      </div>

      {/* Ad Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredAds.map((ad, index) => {
          const PlatformIcon = platformIcons[ad.platform]
          const TypeIcon = typeIcons[ad.type]

          return (
            <motion.div
              key={ad.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative aspect-video overflow-hidden bg-muted">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="object-cover w-full h-full"
                  />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Badge className="bg-background/80 backdrop-blur-sm">
                      <PlatformIcon className="h-3 w-3 mr-1" />
                      {ad.platform}
                    </Badge>
                    <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
                      <TypeIcon className="h-3 w-3 mr-1" />
                      {ad.type}
                    </Badge>
                  </div>
                  <div className="absolute top-2 left-2">
                    <div className="flex items-center gap-1 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md">
                      <IconStar className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                      <span className="text-xs font-medium">{ad.rating}</span>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold line-clamp-1">{ad.title}</h3>
                    <p className="text-sm text-muted-foreground">{ad.brand}</p>
                  </div>
                  <p className="text-sm line-clamp-2">{ad.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {ad.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground">
                        <IconEye className="h-3 w-3" />
                      </div>
                      <p className="text-xs font-medium mt-1">{formatNumber(ad.metrics.impressions)}</p>
                      <p className="text-xs text-muted-foreground">Görüntüleme</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground">
                        <IconClick className="h-3 w-3" />
                      </div>
                      <p className="text-xs font-medium mt-1">{formatNumber(ad.metrics.clicks)}</p>
                      <p className="text-xs text-muted-foreground">Tıklama</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground">
                        <IconTrendingUp className="h-3 w-3" />
                      </div>
                      <p className="text-xs font-medium mt-1">{ad.metrics.ctr.toFixed(1)}%</p>
                      <p className="text-xs text-muted-foreground">CTR</p>
                    </div>
                  </div>
                  <Button className="w-full" size="sm">
                    {ad.cta}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {filteredAds.length === 0 && (
        <div className="text-center py-12">
          <IconSearch className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Sonuç bulunamadı</h3>
          <p className="text-muted-foreground">
            Arama kriterlerinizi değiştirerek tekrar deneyin
          </p>
        </div>
      )}
    </div>
  )
}

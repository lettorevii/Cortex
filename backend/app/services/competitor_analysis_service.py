import requests
import json
from typing import Dict, Any, List, Optional
from app.core.config import settings


class CompetitorAnalysisService:
    def __init__(self):
        self.api_url = settings.OPENWEBUI_API_URL
        self.api_key = settings.OPENWEBUI_API_KEY
        self.model = settings.OPENWEBUI_MODEL

    def find_competitors(
        self,
        product_description: str,
        business_category: str,
        instagram_followers: str,
        ad_budget: str,
        target_audience: Optional[str] = None,
        business_goals: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Find competitors based on product description and business info"""

        prompt = f"""Sen bir sosyal medya ve reklamcılık uzmanısın. Aşağıdaki bilgilere göre Instagram'da rakip işletmeleri bul ve analiz et.

İşletme Bilgileri:
- Ürün/Hizmet: {product_description}
- Kategori: {business_category}
- Takipçi Aralığı: {instagram_followers}
- Reklam Bütçesi: {ad_budget}
- Hedef Kitle: {target_audience or 'Belirtilmemiş'}
- İş Hedefi: {business_goals or 'Belirtilmemiş'}

Görevin:
1. Bu ürün/hizmeti satan veya benzer işi yapan Türkiye'deki Instagram hesaplarını bul
2. Bulunan hesapların takipçi sayısı belirtilen aralıkta ({instagram_followers}) olmalı
3. En az 3, en fazla 5 rakip öner
4. Her rakip için şu bilgileri ver:
   - Instagram kullanıcı adı (@username)
   - Tahmini takipçi sayısı
   - Güçlü yönleri
   - İçerik stratejisi
   - Reklam yaklaşımı (varsa)

Yanıtını JSON formatında ver:
{{
  "competitors": [
    {{
      "username": "@ornek_hesap",
      "estimated_followers": "8K",
      "strengths": ["Güçlü yön 1", "Güçlü yön 2"],
      "content_strategy": "İçerik stratejisi açıklaması",
      "ad_approach": "Reklam yaklaşımı açıklaması"
    }}
  ],
  "market_insights": "Genel pazar analizi ve öneriler"
}}"""

        try:
            response = self._call_ai(prompt)

            # Parse JSON response
            cleaned = response.strip()
            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```")[1].split("```")[0].strip()

            result = json.loads(cleaned)
            return result.get("competitors", [])

        except Exception as e:
            print(f"Error finding competitors: {e}")
            raise Exception(f"Rakip bulma hatası: {str(e)}")

    def analyze_competitors(
        self,
        competitors: List[str],
        business_category: str,
        business_goals: Optional[str] = None,
        content_type: Optional[str] = None
    ) -> Dict[str, Any]:
        """Analyze given competitors and provide insights"""

        competitors_text = ", ".join(competitors)

        prompt = f"""Sen bir sosyal medya ve reklamcılık uzmanısın. Aşağıdaki rakip Instagram hesaplarını analiz et.

Rakipler: {competitors_text}
Kategori: {business_category}
İş Hedefi: {business_goals or 'Belirtilmemiş'}
İçerik Türü: {content_type or 'Belirtilmemiş'}

Görevin:
1. Bu rakiplerin genel stratejilerini analiz et
2. Reklamlarının nasıl öne çıktığını belirle
3. Onlardan sıyrılmak için öneriler sun
4. Son 6-12 aydaki büyüme trendlerini tahmin et
5. Başarılı reklam örneklerini ve özelliklerini açıkla

Yanıtını JSON formatında ver:
{{
  "competitor_strategies": [
    {{
      "username": "@rakip1",
      "strategy": "Strateji açıklaması",
      "ad_highlights": ["Öne çıkan özellik 1", "Öne çıkan özellik 2"],
      "growth_trend": "Büyüme trendi açıklaması",
      "estimated_growth_rate": "Tahmini büyüme oranı (örn: %15-20)"
    }}
  ],
  "differentiation_strategies": [
    "Farklılaşma stratejisi 1",
    "Farklılaşma stratejisi 2",
    "Farklılaşma stratejisi 3"
  ],
  "ad_recommendations": {{
    "content_ideas": ["İçerik fikri 1", "İçerik fikri 2"],
    "targeting_tips": ["Hedefleme önerisi 1", "Hedefleme önerisi 2"],
    "budget_allocation": "Bütçe dağılımı önerisi",
    "best_practices": ["En iyi uygulama 1", "En iyi uygulama 2"]
  }},
  "market_opportunities": "Pazar fırsatları ve boşluklar"
}}"""

        try:
            response = self._call_ai(prompt)

            # Parse JSON response
            cleaned = response.strip()
            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```")[1].split("```")[0].strip()

            result = json.loads(cleaned)
            return result

        except Exception as e:
            print(f"Error analyzing competitors: {e}")
            raise Exception(f"Rakip analizi hatası: {str(e)}")

    def _call_ai(self, prompt: str) -> str:
        """Call OpenWebUI API"""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": "Sen bir sosyal medya ve dijital reklamcılık uzmanısın. Instagram, Facebook ve diğer sosyal medya platformlarında rakip analizi, reklam stratejileri ve içerik optimizasyonu konularında derin bilgiye sahipsin. Türkiye pazarını ve Türk tüketicilerin davranışlarını çok iyi biliyorsun."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "stream": False,
            "temperature": 0.7,
            "max_tokens": 2000
        }

        try:
            # Create a new session for each request to avoid connection pool issues
            session = requests.Session()
            response = session.post(
                f"{self.api_url}/api/chat/completions",
                headers=headers,
                json=payload,
                timeout=120
            )
            session.close()

            if response.status_code != 200:
                raise Exception(f"OpenWebUI API error: {response.status_code} - {response.text}")

            result = response.json()

            if "choices" not in result or len(result["choices"]) == 0:
                raise Exception("Invalid response format from OpenWebUI")

            content = result["choices"][0]["message"]["content"].strip()
            return content

        except requests.exceptions.ConnectionError as e:
            print(f"Connection error: {e}")
            raise Exception(f"OpenWebUI bağlantı hatası. Lütfen OpenWebUI'nin {self.api_url} adresinde çalıştığından emin olun.")
        except requests.exceptions.Timeout as e:
            print(f"Timeout error: {e}")
            raise Exception("OpenWebUI isteği zaman aşımına uğradı. Lütfen tekrar deneyin.")
        except Exception as e:
            print(f"AI call error: {e}")
            raise Exception(f"AI service error: {str(e)}")


competitor_analysis_service = CompetitorAnalysisService()

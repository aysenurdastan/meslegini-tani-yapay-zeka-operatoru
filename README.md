# 🤖 Mesleğini Tanı: Yapay Zeka Operatörü

**Mesleğini Tanı: Yapay Zeka Operatörü**, Türkiye'de yeni gelişen *Yapay Zeka Operatörlüğü* mesleğini merak edenlere somut örneklerle tanıtan, aynı zamanda bölüm öğrencilerine ders notları, kriz simülasyonları ve derin öğrenme tabanlı uzmanlık analiziyle yol gösteren modern bir web platformudur.

---

## 🎯 Temel Özellikler

### 1. Keşif Modu (Bölümü Tanı)
* **Jargonsuz Meslek Özeti:** Yapay Zeka Operatörünün günlük iş akışını 4 somut görev kartıyla anlatır (*Veri Temizleme, Model İzleme, Prompt Denetimi, Veri Güvenliği & Etik*).
* **3 Dakikalık "Dene ve Gör" Mini Görevleri:** Kod bilgisi gerektirmeyen, herkesin mesleği deneyimleyebileceği etkileşimli mikro vakalar.

### 2. Öğrenci Yol Arkadaşı Modu
* **Hap Ders Notları:** Müfredattaki temel konular (*Overfitting, Veri Dengesizliği, Halüsinasyon/Prompt, KVKK/Etik*) için 1 ekrana sığan özet kartlar.
* **Kademeli İpuçlu Kriz Simülatörü (Gemini API):** Gerçek iş günü krizlerini dinamik olarak üreten, öğrenci takıldığında 3 kademeli yönlendirme sunan yapay zeka destekli simülasyon.
* **MLP Uzmanlık Pusulası (Derin Öğrenme):** Kullanıcının teknik ve etik karar puanlarını TensorFlow/Keras ile eğitilmiş **Çok Katmanlı Algılayıcı (MLP)** modeliyle analiz ederek en yatkın olduğu YZ alt uzmanlığını tahmin eder.
* **Operatör Karnesi:** 4 yetkinlik alanında performans özeti ve kişiselleştirilmiş çalışma rotası.

### 3. Topluluk Vaka Havuzu
* Sektörde çalışanların, mezunların ve stajyerlerin gerçek iş hayatı deneyimlerini paylaşabildiği onaylı vaka arşivi.

---

## 🛠️ Teknoloji Yığını

| Katman | Teknolojiler |
|---|---|
| **Frontend** | React, Vite, Tailwind CSS |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy ORM, Pydantic v2 |
| **Yapay Zeka & DL** | Google Gemini API (`google-genai`), TensorFlow / Keras (MLP) |
| **Veritabanı** | SQLite (Geliştirme), PostgreSQL (Canlı) |
| **Güvenlik** | JWT (Access + Refresh Token), `passlib` (bcrypt/argon2), `slowapi` (Rate Limiting), Kısıtlı CORS |

---

## 📁 Proje Klasör Yapısı

```text
meslegini-tani-yz/
├── backend/          # FastAPI sunucusu, auth, Gemini servisi ve MLP tahmin ucu
├── ml/               # Sentetik veri üretimi ve Keras MLP model eğitim scriptleri
├── frontend/         # React + Vite + Tailwind CSS web arayüzü
├── docs/             # Müfredat hap notları, TODO.md ve izole faz dosyaları
│   └── fazlar/       # Faz 1'den Faz 10'a ayrı geliştirme planları
├── .env.example      # Ortam değişkenleri şablonu
├── AGENTS.md         # Proje kuralları ve mimari standartlar
└── README.md

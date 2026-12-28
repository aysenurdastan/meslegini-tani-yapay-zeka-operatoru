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
```

---

## 🚀 Kurulum ve Çalıştırma

### 1. Depoyu Klonlayın
```bash
git clone [https://github.com/aysenurdastan/meslegini-tani-yz.git](https://github.com/aysenurdastan/meslegini-tani-yz.git)
cd meslegini-tani-yz
```

### 2. Ortam Değişkenlerini Ayarlayın
`.env.example` dosyasını kopyalayıp `.env` olarak kaydedin ve kendi anahtarlarınızı ekleyin:
```bash
cp .env.example .env
```
Gerekli değişkenler: `GEMINI_API_KEY`, `SECRET_KEY`, `REFRESH_SECRET_KEY`, `DATABASE_URL`, `ALLOWED_ORIGINS`.

### 3. Backend Kurulumu
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```

### 4. Frontend Kurulumu
```bash
cd frontend
npm install
npm run dev
```

---

## 🔒 Güvenlik Yaklaşımı
* Parolalar asla düz metin saklanmaz; `bcrypt` / `argon2` ile hash'lenir.
* Kimlik doğrulama kısa ömürlü **JWT Access + Refresh Token** yapısı ile sağlanır.
* Tüm API girdileri **Pydantic v2** ile doğrulanır, veritabanı işlemleri yalnızca **SQLAlchemy ORM** üzerinden yürütülür.
* Giriş, kayıt ve Gemini API uçlarında **Rate Limiting** uygulanır.
* Gizli anahtarlar yalnızca `.env` dosyasından okunur ve `.gitignore` ile korunur.

---

## 🗺️ Geliştirme Yol Haritası (10 Faz)
* [x] **Faz 0:** Proje kurulumu, güvenlik kuralları ve modüler klasör yapısı
* [ ] **Faz 1:** Veritabanı ve Güvenli Kullanıcı Girişi (Auth & JWT)
* [ ] **Faz 2:** Keşif Modu İçerikleri ve Hap Ders Notları API
* [ ] **Faz 3:** Gemini API Kriz Motoru ve Kademeli İpucu Sistemi
* [ ] **Faz 4:** MLP Derin Öğrenme Modeli Eğitimi ve Entegrasyonu
* [ ] **Faz 5:** Frontend İskeleti, Tema ve Giriş/Kayıt Ekranları
* [ ] **Faz 6:** Keşif Modu Arayüzü ("Dene ve Gör" Mini Simülasyonu)
* [ ] **Faz 7:** Öğrenci Paneli, Hap Notlar ve Kriz Simülatörü Arayüzü
* [ ] **Faz 8:** Operatör Karnesi (MLP Sonucu) ve İlerleme Profili
* [ ] **Faz 9:** Topluluk Vaka Havuzu (Backend + Frontend)
* [ ] **Faz 10:** Güvenlik Denetimi, Testler ve Canlı Yayın (Render & Vercel)

---

## 👤 Geliştirici
**Ayşenur Daştan**  
Yapay Zeka Operatörlüğü Öğrencisi — Bartın Üniversitesi  
GitHub: [@aysenurdastan](https://github.com/aysenurdastan)

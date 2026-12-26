# Mesleğini Tanı: Yapay Zeka Operatörü — Proje Rehberi (AGENTS.md)

## 1. Proje Özeti
**"Mesleğini Tanı: Yapay Zeka Operatörü"**, bölümü tanımak isteyen adaylara sıfır kodlu deneyim sunan (**Keşif Modu**) ve mevcut öğrencilere hap ders notları, 3 kademeli ipuçlu kriz simülasyonları, MLP tabanlı uzmanlık tahmini ile karne sunan (**Öğrenci Yol Arkadaşı Modu**) iki kapılı, güvenli ve modüler bir web platformudur. Ayrıca onaylı bir **Topluluk Vaka Havuzu** içerir.

## 2. Teknoloji Yığını
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy ORM (Geliştirme: SQLite, Canlı: PostgreSQL), Pydantic v2, `slowapi` (Rate Limiting), `passlib` (`bcrypt`/`argon2`), PyJWT / `python-jose`.
- **Yapay Zeka & Derin Öğrenme:** Google Gemini API (`google-genai` SDK) + TensorFlow/Keras (MLP Uzmanlık Tahmin Modeli).
- **Frontend:** React + Vite + Tailwind CSS (Mobil uyumlu, koyu/aydınlık tema destekli).

## 3. Klasör Yapısı
```text
/
├── .agent/rules/          # Güvenlik, kod kalitesi ve token tasarrufu kuralları
├── backend/               # FastAPI uygulaması, ORM modelleri, servisler ve testler
├── ml/                    # Sentetik veri üretimi, Keras MLP eğitimi ve kayıtlı model
├── frontend/              # React + Vite + Tailwind CSS istemci uygulaması
├── docs/
│   ├── TODO.md            # Ana faz takip listesi
│   ├── icerik.json        # İş kartları, mini görevler ve hap ders notları verisi (Faz 2)
│   └── fazlar/            # İzole faz plan dosyaları (faz01 - faz10)
├── .env.example           # Örnek ortam değişkenleri şablonu
├── .gitignore             # Git hariç tutma kuralları
└── AGENTS.md              # Mimari ve çalışma rehberi
```

## 4. İzole Faz Çalışma Kuralları
1. **Tek Faz Odaklılık:** Yalnızca kullanıcının onay verdiği aktif faz uygulanır. Onay alınmadan sonraki faza geçilmez.
2. **İzole Bağlam:** Sadece aktif fazın gerektirdiği dosyalar okunur ve düzenlenir; gereksiz dosya taraması yapılmaz.
3. **Kural Bağlayıcılığı:** `.agent/rules/guvenlik.md` ve `.agent/rules/kod_ve_token.md` kuralları her fazda zorunludur.
4. **Faz Kapanış Protokolü:**
   - İlgili `docs/fazlar/fazXX_*.md` dosyasındaki ve `docs/TODO.md` içindeki tamamlanan maddeler `[x]` olarak güncellenir.
   - Yapılanlar en fazla 4 kısa maddede sade Türkçe ile özetlenir.
   - Doğrulama/test komutu verilir ve kullanıcı onayı beklenir.

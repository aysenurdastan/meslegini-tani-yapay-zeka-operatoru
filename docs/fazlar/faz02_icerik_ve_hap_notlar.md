# Faz 02 — Keşif İçeriği, Mini Görevler ve Hap Ders Notları API

## Amaç
Platformun statik/yarı-statik eğitim ve tanıtım omurgasını oluşturan `/docs/icerik.json` veri setini hazırlamak ve hem Keşif Modu'na hem Öğrenci Modu'na hızlı, doğrulanmış API uçlarıyla sunmak.

## Oluşturulacak/Düzenlenecek Dosyalar
- `docs/icerik.json`
- `backend/app/schemas/content.py`
- `backend/app/services/content_service.py`
- `backend/app/routers/content.py`
- `backend/app/main.py`

## Adım Adım Görevler
- [x] `docs/icerik.json` içinde jargonsuz **4 somut iş kartını** (Veri Temizleme, Model İzleme, Prompt Denetimi, Veri Güvenliği/Etik) oluştur.
- [x] Her iş kartı için sıfır kodlu, 3 dakikalık etkileşimli **"Dene ve Gör"** mini görev senaryolarını ve seçenek/geri bildirim yapısını `icerik.json` içine ekle.
- [x] Yapay Zeka Operatörlüğü müfredatına uygun 4 temel dersin özet **Hap Ders Notlarını** (temel kavram, gerçek hayat örneği, kritik operatör kuralı) `icerik.json` içine ekle.
- [x] `content.py` şemalarını ve önbellekli okuma yapan `content_service.py` modülünü yaz.
- [x] `/api/icerik/kesif-kartlari`, `/api/icerik/mini-gorevler`, `/api/icerik/hap-notlar` ve mini görev tamamlama puan kaydı uçlarını oluştur.

## Doğrulama/Test Kriteri
- JSON şema doğrulaması hatasız geçmeli; tüm içerik uçları `200 OK` ile eksiksiz Türkçe veri döndürmeli.

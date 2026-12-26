# Faz 03 — Gemini API Kriz Simülatörü ve 3 Kademeli İpucu Motoru

## Amaç
`google-genai` SDK kullanarak gerçekçi yapay zeka operasyon krizleri üreten, öğrenci zorlandığında 3 kademeli ipucu veren ve kullanıcının kararını 4 yetkinlik boyutunda puanlayıp veritabanına kaydeden servisi kurmak.

## Oluşturulacak/Düzenlenecek Dosyalar
- `backend/requirements.txt`
- `backend/app/models/simulation.py`
- `backend/app/schemas/simulation.py`
- `backend/app/services/gemini_service.py`
- `backend/app/routers/simulation.py`
- `backend/app/main.py`

## Adım Adım Görevler
- [x] `google-genai` paketini ekle ve API anahtarını güvenli şekilde `.env` üzerinden okuyan `gemini_service.py` istemcisini kur.
- [x] Kriz oturumlarını, açılan ipucu kademesini (1, 2, 3) ve kazanılan yetkinlik puanlarını saklayan `SimulationSession` ORM modelini oluştur.
- [x] Keşif ve Öğrenci modlarına uygun, yapılandırılmış JSON çıktı üreten (token dostu) kriz üretme ve değerlendirme sistem promptlarını tasarla.
- [x] 3 kademeli ipucu mantığını (1: Kavramsal yönlendirme, 2: Daraltılmış odak, 3: Somut çözüm adımı + küçük puan kesintisi) uygula.
- [x] `slowapi` Rate Limiting korumalı `/api/simulasyon/baslat`, `/api/simulasyon/ipucu` ve `/api/simulasyon/cevapla` uçlarını oluştur; puanları kullanıcı ilerlemesine işle.

## Doğrulama/Test Kriteri
- Kriz başlatma, sırasıyla 1-2-3. ipuçlarını alma ve yanıt gönderip 4 boyutta (Veri, Model, Prompt, Etik/Güvenlik) yapılandırılmış puan/geri bildirim alma akışı hatasız çalışmalı.

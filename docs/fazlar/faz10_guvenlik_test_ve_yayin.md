# Faz 10 — Güvenlik Denetimi, Otomatik Testler ve Canlı Yayın Hazırlığı

## Amaç
Tüm güvenlik kurallarının eksiksiz uygulandığını doğrulamak, backend `pytest` ve frontend `build` testlerini geçirmek, Render (Backend + PostgreSQL) ve Vercel (Frontend) canlı yayın yapılandırmaları ile `README.md` dokümantasyonunu tamamlamak.

## Oluşturulacak/Düzenlenecek Dosyalar
- `backend/tests/conftest.py`
- `backend/tests/test_auth_and_security.py`
- `backend/tests/test_content_and_mlp.py`
- `backend/tests/test_community.py`
- `render.yaml`
- `frontend/vercel.json`
- `README.md`

## Adım Adım Görevler
- [ ] `.agent/rules/guvenlik.md` maddelerine göre kod tabanını denetle (sabit kodlanmış sırlar, CORS `*` kontrolü, Rate Limit kapsama alanı, ORM kullanımı, JWT süreleri).
- [ ] Auth akışı, Rate Limiting, içerik uçları, MLP uzmanlık tahmini ve Topluluk Vaka Havuzu onay kurallarını doğrulayan `pytest` test paketini yaz.
- [ ] Frontend üretim derlemesini (`npm run build`) çalıştır ve varsa kırık link/uyarıları gider.
- [ ] Canlıya alma için `render.yaml` (FastAPI + PostgreSQL) ve `frontend/vercel.json` (SPA yönlendirme + güvenlik başlıkları) dosyalarını hazırla.
- [ ] Kurulum, `.env` ayarları, MLP model eğitimi, test çalıştırma ve canlıya alma adımlarını anlatan kapsamlı Türkçe `README.md` yaz.

## Doğrulama/Test Kriteri
- `pytest` tüm testleri yeşil (`PASSED`) geçmeli ve `npm run build` sıfır hatayla üretim paketini oluşturmalı.

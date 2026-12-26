# Faz 09 — Onaylı Topluluk Vaka Havuzu (Backend + Frontend)

## Amaç
Gerçek meslek sahiplerinin ve öğrencilerin sahada veya projelerde karşılaştıkları yapay zeka operasyon vakalarını paylaşabildiği, moderasyon/onay mekanizmalı güvenli Topluluk Vaka Havuzunu geliştirmek.

## Oluşturulacak/Düzenlenecek Dosyalar
- `backend/app/models/community.py`
- `backend/app/schemas/community.py`
- `backend/app/routers/community.py`
- `frontend/src/pages/CommunityCasesPage.jsx`
- `frontend/src/components/community/CaseCard.jsx`
- `frontend/src/components/community/SubmitCaseForm.jsx`
- `frontend/src/components/community/ModerationPanel.jsx`

## Adım Adım Görevler
- [ ] `CommunityCase` ORM modelini (`title`, `category`, `problem_summary`, `action_taken`, `lesson_learned`, `author_role`, `status: pending/approved/rejected`) oluştur.
- [ ] XSS/içerik uzunluğu doğrulamalı Pydantic v2 şemalarını ve Rate Limiting korumalı vaka gönderme (`POST /api/topluluk/vakalar`) ucunu yaz.
- [ ] Sadece onaylı (`approved`) vakaları listeleyen genel uç ile yalnızca `admin` rolündeki kullanıcıların erişebildiği onay/red moderasyon uçlarını oluştur.
- [ ] Kategori filtreli `CommunityCasesPage`, yeni vaka paylaşım formu (`SubmitCaseForm`) ve yönetici onay arayüzünü (`ModerationPanel`) geliştir.

## Doğrulama/Test Kriteri
- Standart kullanıcı vaka gönderdiğinde `pending` durumunda kaydedilmeli ve genel listede görünmemeli; `admin` onayladıktan sonra Topluluk Vaka Havuzunda yayınlanmalı.

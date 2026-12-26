# Sıkı Güvenlik Kuralları (Zorunlu)

Bu projede geliştirilen tüm backend, yapay zeka ve frontend bileşenleri aşağıdaki güvenlik kurallarına eksiksiz uymak zorundadır:

1. **Şifre Güvenliği:**
   - Kullanıcı şifreleri asla düz metin (plain-text) olarak saklanmaz veya loglanmaz.
   - Şifreler `passlib` üzerinden `bcrypt` veya `argon2` algoritması ile hash'lenir.

2. **Kimlik Doğrulama ve Yetkilendirme (JWT):**
   - Kimlik doğrulama **JWT (Access Token + Refresh Token)** mimarisiyle yapılır.
   - Token geçerlilik süreleri kısa tutulur (ör. Access Token: 15-30 dk, Refresh Token: 7 gün).
   - Rol/yetki kontrolleri (ör. Topluluk Vaka Havuzu onay mekanizması) FastAPI `Depends` katmanında doğrulanır.

3. **Girdi Doğrulama ve Veritabanı Güvenliği:**
   - Tüm API girdileri **Pydantic v2** şemalarıyla tip, uzunluk ve format açısından sıkı doğrulamadan geçirilir (XSS ve enjeksiyon koruması).
   - Projede **ham SQL (raw SQL) yazılması kesinlikle yasaktır**; tüm veritabanı işlemleri yalnızca **SQLAlchemy ORM** parametrik sorgularıyla yapılır.

4. **CORS Politikası:**
   - `allow_origins=["*"]` kullanımı kesinlikle yasaktır.
   - CORS yalnızca `.env` içerisindeki `ALLOWED_ORIGINS` değişkeninde tanımlı güvenilir frontend adreslerine kısıtlanır.

5. **İstek Sınırlandırma (Rate Limiting):**
   - Kritik uçlarda (`/api/auth/login`, `/api/auth/register`, Gemini API kriz simülasyonu ve ipucu uçları) `slowapi` ile **Rate Limiting** uygulanır.

6. **Gizli Anahtar ve Ortam Yönetimi:**
   - Hiçbir API anahtarı (`GEMINI_API_KEY`), JWT sırrı (`SECRET_KEY`, `REFRESH_SECRET_KEY`) veya veritabanı kimlik bilgisi kaynak koda gömülmez.
   - Tüm gizli değerler `.env` dosyasından okunur ve `.env` dosyası her zaman `.gitignore` içinde tutulur.

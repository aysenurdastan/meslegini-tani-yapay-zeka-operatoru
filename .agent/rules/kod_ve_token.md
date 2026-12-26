# Kod Kalitesi, Modülerlik ve Token Tasarrufu Kuralları

1. **Modüler Dosya Mimarisi:**
   - Tek bir dosyaya yüzlerce satır kod yığılmaz. Router, şema, model, servis ve bileşenler sorumluluklarına göre küçük, okunabilir modüllere ayrılır.
   - Fonksiyonlar tek bir sorumluluğu yerine getirir (Single Responsibility).

2. **Kod Dili ve Yorum Satırları:**
   - Kritik iş mantığı, güvenlik kontrolleri ve yapay zeka entegrasyon adımları kısa, anlaşılır **Türkçe yorum satırları** ile açıklanır.
   - Kullanıcıya dönen hata mesajları sade, anlaşılır Türkçe olur ve iç sistem detaylarını (stack trace) sızdırmaz.

3. **Token Tasarrufu İlkeleri:**
   - Sadece aktif faz dosyasını (`docs/fazlar/fazXX_*.md`) ve o fazın doğrudan temas ettiği dosyaları oku/düzenle.
   - Yanıtlarda uzun kod tekrarlarından ve gereksiz teorik açıklamalardan kaçın.
   - Gemini API çağrılarında sistem talimatlarını öz ve yapılandırılmış (JSON çıktılı) tutarak çalışma zamanı token maliyetini düşür.

4. **Test, Özet ve Onay Disiplini:**
   - Her faz sonunda kodun çalıştığını doğrulayan net bir test/çalıştırma komutu paylaşılır.
   - Tamamlanan adımlar hem ilgili faz dosyasında hem `docs/TODO.md` dosyasında `[x]` olarak işaretlenir.
   - Faz özeti **en fazla 4 madde** ile sınırlandırılır ve sonraki faza geçmeden önce mutlaka kullanıcı onayı beklenir.

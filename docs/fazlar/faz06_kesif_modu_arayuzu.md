# Faz 06 — 1. Kapı: Keşif Modu ve "Dene ve Gör" Mini Simülasyon Arayüzü

## Amaç
Mesleği hiç bilmeyen adayların jargonsuz biçimde Yapay Zeka Operatörlüğünü tanımasını sağlayan 4 somut iş kartını ve sıfır kodlu 3 dakikalık etkileşimli "Dene ve Gör" mini görev ekranını geliştirmek.

## Oluşturulacak/Düzenlenecek Dosyalar
- `frontend/src/pages/ExplorePage.jsx`
- `frontend/src/components/explore/JobCard.jsx`
- `frontend/src/components/explore/TryAndSeeModal.jsx`
- `frontend/src/components/explore/DiscoverySummary.jsx`
- `frontend/src/App.jsx`

## Adım Adım Görevler
- [ ] `/api/icerik/kesif-kartlari` verisini çeken "Yapay Zeka Operatörlüğü Nedir?" giriş bölümü ve 4 somut iş kartı (`JobCard`) bileşenini oluştur.
- [ ] Veri Temizleme, Model İzleme, Prompt Denetimi ve Veri Güvenliği/Etik için sıfır kodlu etkileşimli **"Dene ve Gör"** mini görev arayüzünü (`TryAndSeeModal`) geliştir.
- [ ] Mini görev tamamlandığında anında sade Türkçe geri bildirim ve "Sen bu görevi yaparken bir YZ Operatörü gibi düşündün!" özet rozetini (`DiscoverySummary`) göster.
- [ ] Giriş yapmış kullanıcılarda tamamlanan mini görev ilerlemesini backend'e kaydet; misafir kullanıcılara kayıt olmaya davet eden yumuşak yönlendirme ekle.

## Doğrulama/Test Kriteri
- Misafir veya kayıtlı bir kullanıcı 4 iş kartını inceleyebilmeli ve 3 dakikalık mini görevleri sıfır kodla baştan sona etkileşimli olarak tamamlayabilmeli.

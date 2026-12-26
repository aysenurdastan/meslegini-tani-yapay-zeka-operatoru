# Faz 08 — Operatör Karnesi, MLP Uzmanlık Grafiği ve Kişisel Çalışma Rotası

## Amaç
Öğrencinin biriken yetkinlik puanlarını görselleştiren Operatör Karnesi ekranını, Keras MLP modelinin tahmin ettiği en uygun YZ uzmanlık rolünü ve zayıf yönlere göre önerilen kişisel çalışma rotasını sunmak.

## Oluşturulacak/Düzenlenecek Dosyalar
- `backend/app/routers/report_card.py`
- `frontend/src/pages/ReportCardPage.jsx`
- `frontend/src/components/report/CompetencyChart.jsx`
- `frontend/src/components/report/MlpRoleBadge.jsx`
- `frontend/src/components/report/StudyRoadmap.jsx`
- `frontend/src/App.jsx`

## Adım Adım Görevler
- [ ] Kullanıcının tamamladığı simülasyon geçmişini, 4 yetkinlik ortalamasını, seviye/rozet durumunu ve MLP tahmin sonucunu tek uçta birleştiren `/api/karne/ozet` ucunu yaz.
- [ ] 4 temel yetkinliği (Veri Temizleme, Model İzleme, Prompt Denetimi, Veri Güvenliği/Etik) görselleştiren duyarlı `CompetencyChart` (SVG/bar/radar) bileşenini oluştur.
- [ ] Keras MLP modelinden gelen uzmanlık tahminini ve sınıf olasılık yüzdelerini açıklayan `MlpRoleBadge` kartını tasarla.
- [ ] En düşük puanlı yetkinliklere karşılık gelen Hap Ders Notlarını ve kriz pratiklerini öneren **Kişisel Çalışma Rotası** (`StudyRoadmap`) bileşenini ekle.

## Doğrulama/Test Kriteri
- Operatör Karnesi sayfası açıldığında 4 yetkinlik grafiği, MLP uzmanlık rolü yüzdeleri, operatör seviyesi ve tıklanabilir çalışma önerileri hatasız görüntülenmeli.

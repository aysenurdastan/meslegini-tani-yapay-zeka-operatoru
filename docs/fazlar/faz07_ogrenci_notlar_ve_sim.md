# Faz 07 — 2. Kapı: Öğrenci Paneli, Hap Ders Notları ve Kriz Simülatörü Arayüzü

## Amaç
Yapay Zeka Operatörlüğü öğrencileri için müfredat uyumlu Hap Ders Notları okuyucusunu ve zorlandığında 3 kademeli ipucu açabilen Gemini destekli Kriz Simülatörü ekranını oluşturmak.

## Oluşturulacak/Düzenlenecek Dosyalar
- `frontend/src/pages/StudentDashboardPage.jsx`
- `frontend/src/pages/StudyNotesPage.jsx`
- `frontend/src/pages/CrisisSimulatorPage.jsx`
- `frontend/src/components/student/NoteCard.jsx`
- `frontend/src/components/student/HintLadder.jsx`
- `frontend/src/components/student/EvaluationResult.jsx`
- `frontend/src/App.jsx`

## Adım Adım Görevler
- [ ] Öğrencinin hızlıca Hap Ders Notlarına, Kriz Simülatörüne ve Karnesine geçebildiği `StudentDashboardPage` karşılama panelini oluştur.
- [ ] Ders/konu filtrelemeli, okundu işaretli kısa **Hap Ders Notları** (`StudyNotesPage` & `NoteCard`) arayüzünü geliştir.
- [ ] Kategori ve zorluk seçimiyle Gemini API'den canlı kriz senaryosu başlatan `CrisisSimulatorPage` ekranını kur.
- [ ] Kademeli olarak açılan **3 Kademeli İpucu Merdiveni** (`HintLadder`) bileşenini ve yanıt sonrası 4 boyutlu puan + yapıcı geri bildirim kartını (`EvaluationResult`) ekle.

## Doğrulama/Test Kriteri
- Öğrenci giriş yapıp hap notları okuyabilmeli, bir kriz simülasyonu başlatıp sırasıyla 1-2-3. ipuçlarını açabilmeli ve yanıt gönderdiğinde detaylı puanlamasını ekranda görebilmeli.

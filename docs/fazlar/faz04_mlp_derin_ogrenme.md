# Faz 04 — Keras/TensorFlow MLP Uzmanlık Tahmin Modeli ve API Entegrasyonu

## Amaç
Kullanıcının 4 temel yetkinlik puanı ve simülasyon karar metriklerine göre en uygun Yapay Zeka Operatörü uzmanlık rolünü tahmin eden Keras/TensorFlow tabanlı Çok Katmanlı Algılayıcı (MLP) derin öğrenme modelini eğitmek ve FastAPI üzerinden sunmak.

## Oluşturulacak/Düzenlenecek Dosyalar
- `ml/requirements-ml.txt`
- `ml/generate_dataset.py`
- `ml/train_mlp.py`
- `ml/artifacts/` (eğitilmiş `.keras` modeli, ölçekleyici ve etiket eşlemesi)
- `backend/app/schemas/prediction.py`
- `backend/app/services/mlp_service.py`
- `backend/app/routers/prediction.py`
- `backend/app/main.py`

## Adım Adım Görevler
- [ ] `ml/generate_dataset.py` ile operatör yetkinlik vektörlerini (Veri Kalitesi, Model İzleme, Prompt Mühendisliği, Etik/Güvenlik, İpucu Kullanım Oranı) ve hedef uzmanlık sınıflarını içeren dengeli sentetik veri seti üret.
- [ ] `ml/train_mlp.py` içinde Keras `Sequential` / Functional API ile MLP mimarisini (Dense, BatchNormalization/Dropout, Softmax) kur, eğit ve doğruluk metriklerini raporla.
- [ ] Eğitilen modeli (`role_mlp.keras`), normalizasyon parametrelerini ve sınıf etiketlerini `ml/artifacts/` altına kaydet.
- [ ] Backend açılışında modeli belleğe tek sefer yükleyen (`lifespan`) `mlp_service.py` tahmin servisini yaz.
- [ ] Kullanıcının güncel puanlarıyla olasılık dağılımı ve önerilen uzmanlık rolünü döndüren `/api/tahmin/uzmanlik` ucunu oluştur.

## Doğrulama/Test Kriteri
- MLP eğitim betiği `%85+` doğrulama başarımıyla modeli kaydetmeli ve `/api/tahmin/uzmanlik` ucu geçerli olasılık yüzdeleriyle uzmanlık rolü döndürmeli.

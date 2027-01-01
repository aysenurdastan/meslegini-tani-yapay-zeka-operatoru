import React, { useState } from "react";
import {
  CheckCircle2,
  Database,
  Filter,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const DATASETS = [
  {
    id: "geridonusum",
    name: "Akıllı Geri Dönüşüm Kamerası",
    desc: "Okul koridorundaki geri dönüşüm kutusunun plastik, kağıt ve camı doğru ayırt etmesi için veri setini temizle.",
    items: [
      {
        id: "g1",
        text: "Farklı açılardan çekilmiş, net etiketlenmiş temiz su şişesi fotoğrafları",
        shouldKeep: true,
        reason: "Net ve doğru etiketli örnekler modelin tanıma başarısını artırır.",
      },
      {
        id: "g2",
        text: "'Cam Şişe' olarak yanlış etiketlenmiş karton meyve suyu kutusu görseli",
        shouldKeep: false,
        reason: "Yanlış etiketli veri modeli yanıltır; eğitime girmeden ayıklanmalıdır.",
      },
      {
        id: "g3",
        text: "Arka planda öğrencilerin kimlik kartı ve yüzlerinin net göründüğü fotoğraf",
        shouldKeep: false,
        reason: "Kişisel gizliliği korumak için yüz ve kimlik bilgileri maskelenmeli veya çıkarılmalıdır.",
      },
      {
        id: "g4",
        text: "Hem gündüz hem akşam ışığında çekilmiş geri dönüştürülebilir kağıt örnekleri",
        shouldKeep: true,
        reason: "Farklı ışık koşulları modelin gerçek hayatta daha kararlı çalışmasını sağlar.",
      },
      {
        id: "g5",
        text: "Tamamen karanlık ve ne olduğu seçilemeyen bulanık kamera kaydı",
        shouldKeep: false,
        reason: "Aşırı gürültülü ve belirsiz görüntüler modelin karar sınırını bozar.",
      },
    ],
  },
  {
    id: "kutuphane",
    name: "Okul Kütüphanesi Kitap Öneri Botu",
    desc: "Öğrencilere yaşlarına uygun kitaplar öneren sevimli kütüphane asistanının eğitim verilerini seç.",
    items: [
      {
        id: "k1",
        text: "Yaş gruplarına ve konularına göre özenle ayrılmış özet kitap tanıtımları",
        shouldKeep: true,
        reason: "Yapılandırılmış ve yaşa uygun içerik doğru öneri yapmanın temelidir.",
      },
      {
        id: "k2",
        text: "Öğrencilerin ev adresi ve telefon numaralarını içeren ödünç alma listesi",
        shouldKeep: false,
        reason: "Kişisel veriler (KVKK) asla dil modeli eğitim kümesine dahil edilmez!",
      },
      {
        id: "k3",
        text: "Yazarı ve sayfa sayısı birbirine karışmış, yarım kalmış bozuk metin satırları",
        shouldKeep: false,
        reason: "Bozuk kayıtlar asistanın yanlış yazar-kitap eşleştirmesi yapmasına yol açar.",
      },
      {
        id: "k4",
        text: "Bilim, macera, sanat ve doğa türlerinden dengeli seçilmiş kitap listesi",
        shouldKeep: true,
        reason: "Çeşitli ve dengeli veri seti her ilgi alanına adil öneri sunulmasını sağlar.",
      },
    ],
  },
];

export default function DataSorterGame() {
  const [datasetIdx, setDatasetIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const dataset = DATASETS[datasetIdx];
  const finished = stepIdx >= dataset.items.length;
  const currentItem = dataset.items[stepIdx];

  const handleDecision = (keepInTraining) => {
    if (feedback !== null || finished) return;
    const isRight = keepInTraining === currentItem.shouldKeep;
    if (isRight) setCorrectCount((c) => c + 1);
    setFeedback({ isRight, reason: currentItem.reason });
  };

  const handleNextItem = () => {
    setStepIdx((s) => s + 1);
    setFeedback(null);
  };

  const switchDataset = (idx) => {
    setDatasetIdx(idx);
    setStepIdx(0);
    setCorrectCount(0);
    setFeedback(null);
  };

  const healthPercent = Math.round(
    (correctCount / dataset.items.length) * 100
  );

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {DATASETS.map((ds, idx) => (
            <button
              key={ds.id}
              type="button"
              onClick={() => switchDataset(idx)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                idx === datasetIdx
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {ds.name}
            </button>
          ))}
        </div>

        <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
          Model Sağlığı: %{healthPercent}
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
        {dataset.desc}
      </p>

      {/* İlerleme Çubuğu */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-400 transition-all duration-300"
          style={{
            width: `${Math.round((stepIdx / dataset.items.length) * 100)}%`,
          }}
        />
      </div>

      {finished ? (
        <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50/60 p-6 text-center dark:border-teal-500/30 dark:bg-teal-500/10">
          <ShieldCheck className="mx-auto h-11 w-11 text-teal-600 dark:text-teal-400" />
          <h4 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
            Veri Seti Hazır! ({correctCount} / {dataset.items.length} Doğru Karar)
          </h4>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Temiz ve gizliliğe saygılı veri seçimin sayesinde{" "}
            <strong>{dataset.name}</strong> güvenle çalışmaya hazır.
          </p>
          <button
            type="button"
            onClick={() => switchDataset((datasetIdx + 1) % DATASETS.length)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Diğer Veri Görevine Geç
          </button>
        </div>
      ) : (
        <div className="mt-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
              <Database className="h-3.5 w-3.5 text-indigo-500" />
              Gelen Veri Örneği ({stepIdx + 1} / {dataset.items.length})
            </span>
            <p className="mt-2 text-base font-bold text-slate-900 dark:text-white">
              {currentItem.text}
            </p>
          </div>

          {feedback === null ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleDecision(true)}
                className="flex items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/80 px-4 py-3.5 text-sm font-bold text-teal-800 transition hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                Eğitime Ekle (Temiz Veri)
              </button>
              <button
                type="button"
                onClick={() => handleDecision(false)}
                className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
              >
                <Filter className="h-4 w-4" />
                Ayıkla / Gizliliği Koru
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div
                className={`rounded-2xl border p-4 text-xs sm:text-sm ${
                  feedback.isRight
                    ? "border-teal-200 bg-teal-50/80 text-teal-900 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-200"
                    : "border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                }`}
              >
                <strong>
                  {feedback.isRight ? "Doğru Operatör Kararı! " : "Küçük Bir İpucu: "}
                </strong>
                {feedback.reason}
              </div>

              <button
                type="button"
                onClick={handleNextItem}
                className="w-full rounded-2xl bg-indigo-600 py-3 text-sm font-bold text-white transition hover:bg-indigo-500"
              >
                Sonraki Veriyi İncele →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

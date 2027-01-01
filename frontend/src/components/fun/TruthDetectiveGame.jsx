import React, { useState } from "react";
import {
  Award,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  SearchCheck,
  XCircle,
} from "lucide-react";

const CARD_POOL = [
  {
    id: 1,
    topic: "Doğa & Bilim",
    statement: "Ahtapotların üç kalbi vardır ve kanları mavi renklidir.",
    isTrue: true,
    note: "Gerçek! İki kalp solungaçlara, bir kalp vücuda kan pompalar; bakır bazlı hemosiyanin proteini kanlarına mavi renk verir.",
  },
  {
    id: 2,
    topic: "Uzay",
    statement:
      "Ay'ın 'karanlık yüzü' olarak adlandırılan arka tarafına hiçbir zaman Güneş ışığı değmez.",
    isTrue: false,
    note: "AI Kurmacası! Ay'ın arka yüzü de ön yüzü kadar Güneş ışığı alır; yalnızca Dünya'dan görünmediği için 'uzak yüz' denir.",
  },
  {
    id: 3,
    topic: "Canlılar Dünyası",
    statement:
      "Bal arıları insanların yüz hatlarını öğrenebilir ve daha önce gördükleri yüzleri ayırt edebilir.",
    isTrue: true,
    note: "Gerçek! Bilimsel deneyler arıların yüz öğelerini bir bütün (örüntü) olarak hafızalarında tutabildiğini göstermiştir.",
  },
  {
    id: 4,
    topic: "Yapay Zeka",
    statement:
      "Bir yapay zeka asistanının cevabı ne kadar uzun ve kendinden eminse doğruluk ihtimali o kadar yüksektir.",
    isTrue: false,
    note: "AI Kurmacası! Dil modelleri yanlış bilgileri de çok akıcı ve emin bir üslupla yazabilir; AI Operatörü mutlaka kaynak doğrulaması yapar.",
  },
  {
    id: 5,
    topic: "Gezegenler",
    statement: "Venüs gezegeninde bir gün, bir yıldan daha uzun sürer.",
    isTrue: true,
    note: "Gerçek! Venüs kendi ekseni etrafında o kadar yavaş döner ki, Güneş etrafındaki bir tam turunu daha önce tamamlar.",
  },
  {
    id: 6,
    topic: "Şehir Efsaneleri",
    statement:
      "Çin Seddi, Ay yüzeyinden çıplak gözle net biçimde seçilebilen tek insan yapımı eserdir.",
    isTrue: false,
    note: "AI Kurmacası! İnternette çok sık tekrarlandığı için bazı modeller bunu gerçek sanabilir; oysa genişliği Ay'dan seçilmeyecek kadar dardır.",
  },
  {
    id: 7,
    topic: "Doğa",
    statement:
      "Su samurları uyurken akıntıda birbirlerinden uzaklaşmamak için el ele tutuşurlar.",
    isTrue: true,
    note: "Gerçek! Su üzerinde dinlenirken grup halinde bir arada kalmak için patilerini kenetlerler.",
  },
  {
    id: 8,
    topic: "Yapay Zeka",
    statement:
      "Yapay zeka modelleri teşekkür edildiğinde insanlardaki gibi gerçek mutluluk duygusu hisseder.",
    isTrue: false,
    note: "AI Kurmacası! Modeller nazik yanıtlar üretecek şekilde eğitilir ancak biyolojik bilinç veya duygu hissetmezler.",
  },
];

function shuffleCards(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 6);
}

export default function TruthDetectiveGame() {
  const [deck, setDeck] = useState(() => shuffleCards(CARD_POOL));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState(null);
  const [completed, setCompleted] = useState(false);

  const card = deck[currentIdx];

  const handleChoice = (userSaysTrue) => {
    if (result !== null) return;
    const correct = userSaysTrue === card.isTrue;
    if (correct) setScore((s) => s + 1);
    setResult({ correct });
  };

  const handleNext = () => {
    if (currentIdx + 1 >= deck.length) {
      setCompleted(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setResult(null);
    }
  };

  const handleRestart = () => {
    setDeck(shuffleCards(CARD_POOL));
    setCurrentIdx(0);
    setScore(0);
    setResult(null);
    setCompleted(false);
  };

  if (completed) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Award className="mx-auto h-12 w-12 text-teal-500" />
        <h3 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
          Harika Gözlem! Skorun: {score} / {deck.length}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Yapay zeka modelleri bazen yaygın şehir efsanelerini gerçek bilgiyle
          karıştırabilir. Meraklı ve sorgulayıcı kalmak, iyi bir{" "}
          <strong>Yapay Zeka Operatörünün</strong> en değerli özelliğidir.
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-500"
        >
          <RefreshCw className="h-4 w-4" />
          Yeni Kartlarla Tekrar Oyna
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
          <SearchCheck className="h-3.5 w-3.5" />
          Kart {currentIdx + 1} / {deck.length} • {card.topic}
        </span>
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
          Doğru Tespit: {score}
        </span>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-6 dark:border-slate-800 dark:bg-slate-950/70">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          AI Asistanın İddiası:
        </div>
        <p className="mt-2 text-base font-bold leading-relaxed text-slate-900 dark:text-white sm:text-lg">
          &ldquo;{card.statement}&rdquo;
        </p>
      </div>

      {result === null ? (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleChoice(true)}
            className="flex items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/80 px-5 py-3.5 text-sm font-bold text-teal-800 transition hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20"
          >
            <CheckCircle2 className="h-4 w-4" />
            Gerçek Bilgi
          </button>
          <button
            type="button"
            onClick={() => handleChoice(false)}
            className="flex items-center justify-center gap-2 rounded-2xl border border-violet-200 bg-violet-50/80 px-5 py-3.5 text-sm font-bold text-violet-800 transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
          >
            <HelpCircle className="h-4 w-4" />
            AI Kurmacası (Yanılgı)
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div
            className={`rounded-2xl border p-4 text-sm ${
              result.correct
                ? "border-teal-200 bg-teal-50/80 text-teal-900 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-200"
                : "border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {result.correct ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Doğru Yakaladın!
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Şaşırtıcı Bir Detaydı!
                </>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
              {card.note}
            </p>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-500"
          >
            {currentIdx + 1 >= deck.length
              ? "Sonucu Gör →"
              : "Sıradaki Karta Geç →"}
          </button>
        </div>
      )}
    </div>
  );
}

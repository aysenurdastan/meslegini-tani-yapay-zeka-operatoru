import React, { useState } from "react";
import {
  Check,
  Copy,
  Lightbulb,
  Loader2,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Wand2,
} from "lucide-react";
import { apiClient } from "../../api/client.js";

const IDEA_PRESETS = [
  "Sokak hayvanları için mama ve su kaplarının doluluk durumunu takip eden mahalle asistanı",
  "Çocukların çizdiği renkli resimleri eğitici sesli masallara dönüştüren hikaye arkadaşı",
  "Evdeki bitkilerin yaprak renginden su ve ışık ihtiyacını anlayan akıllı bahçıvan",
  "Aile büyüklerinin geleneksel yemek tariflerini sesli sohbetle adım adım kayıt altına alan mutfak rehberi",
  "Öğrencilerin ders çalışırken odaklanmasını kolaylaştıran kısa mola ve nefes planlayıcı",
];

const AI_CAPABILITIES = [
  "Görsel Tanıma ve Analiz",
  "Doğal Dil ve Hikaye Üretimi",
  "Sesli Etkileşim ve Rehberlik",
  "Akıllı Planlama ve Öneri",
];

const ASSISTANT_TONES = [
  "Sıcak, Samimi ve Motive Edici",
  "Meraklı, Oyunbaz ve Neşeli",
  "Sakin, Sade ve Güven Verici",
];

const OPERATOR_SAFEGUARDS = [
  "Her Yaşa Uygunluk ve Nezaket Filtresi",
  "Kişisel Veri ve Konum Maskeleme",
  "Emin Olunmayan Bilgide Kaynak Doğrulama",
  "İnsan Onaylı Güvenli Öneri Adımı",
];

const STARTER_CARD = {
  proje_adi: "Pera Rehber",
  slogan:
    "Evdeki bitkilerin yaprak renginden su ve ışık ihtiyacını sıcak bir dille anlatan akıllı bahçıvan.",
  nasil_calisir:
    "Görsel Tanıma ve Analiz modülü yaprak fotoğrafını inceler; öneriler kullanıcıya gösterilmeden önce 'Emin Olunmayan Bilgide Kaynak Doğrulama' kuralıyla kontrol edilir.",
  olasi_risk_senaryosu:
    "Akşam karanlığında çekilen fotoğraflarda gölge nedeniyle yaprakların olduğundan daha solgun görünmesi.",
  operator_dokunusu:
    "Yapay Zeka Operatörü ışık kalitesi kontrolü ekler; fotoğraf karanlıksa model yanlış teşhis koymak yerine nazikçe gün ışığında yeni bir çekim ister.",
  ornek_deneyim:
    "Fotoğraf yüklenir -> Yaprak dokusu incelenir -> 'Fesleğenin yaprakları sağlıklı görünüyor, toprağı hafif kuruduğunda yarım bardak su verebilirsin' mesajı sunulur.",
  operator_ipucu:
    "Operatör Notu: Modelin 'Işık yetersiz, lütfen tekrar çekin' diyebilmesi yanlış bakım önerisi vermesinden çok daha değerlidir.",
  metrikler: {
    toplumsal_fayda: 91,
    kullanim_keyfi: 94,
    guvenilirlik_skoru: 95,
  },
};

export default function CreativeProjectStudio() {
  const [konu, setKonu] = useState(IDEA_PRESETS[2]);
  const [yetenek, setYetenek] = useState(AI_CAPABILITIES[0]);
  const [ton, setTon] = useState(ASSISTANT_TONES[0]);
  const [onlem, setOnlem] = useState(OPERATOR_SAFEGUARDS[2]);

  const [card, setCard] = useState(STARTER_CARD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleInspireMe = () => {
    setKonu(IDEA_PRESETS[Math.floor(Math.random() * IDEA_PRESETS.length)]);
    setYetenek(
      AI_CAPABILITIES[Math.floor(Math.random() * AI_CAPABILITIES.length)]
    );
    setTon(ASSISTANT_TONES[Math.floor(Math.random() * ASSISTANT_TONES.length)]);
    setOnlem(
      OPERATOR_SAFEGUARDS[
        Math.floor(Math.random() * OPERATOR_SAFEGUARDS.length)
      ]
    );
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleaned = konu.trim();
    if (cleaned.length < 3) {
      setError("Lütfen en az 3 karakterlik bir proje fikri yazın.");
      return;
    }
    if (/[<>]/.test(cleaned)) {
      setError("Proje açıklamasında HTML etiketi (< veya >) kullanılamaz.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await apiClient.post(
        "/api/fun/generate-project",
        {
          konu: cleaned,
          yetenek,
          ton,
          guvenlik_onlemi: onlem,
        },
        { auth: false }
      );
      setCard(response);
    } catch (err) {
      setError(err?.message || "Proje kartı oluşturulurken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!card) return;
    const text = `${card.proje_adi} — ${card.slogan}\nNasıl Çalışır: ${card.nasil_calisir}\nOperatör Dokunuşu: ${card.operator_dokunusu}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Sol Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Fikir Atölyesi
          </h3>
          <button
            type="button"
            onClick={handleInspireMe}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300"
          >
            <Shuffle className="h-3.5 w-3.5" />
            İlham Ver
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="studio-topic"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Hayalindeki Faydalı veya Eğlenceli AI Fikri
            </label>
            <textarea
              id="studio-topic"
              rows={3}
              maxLength={160}
              value={konu}
              onChange={(e) => setKonu(e.target.value)}
              placeholder="Örn: Çocukların çizimlerini sesli masallara dönüştüren uygulama..."
              className="w-full rounded-2xl border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="studio-cap"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Yapay Zeka Yeteneği
            </label>
            <select
              id="studio-cap"
              value={yetenek}
              onChange={(e) => setYetenek(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {AI_CAPABILITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="studio-tone"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Asistanın İletişim Tarzı
            </label>
            <select
              id="studio-tone"
              value={ton}
              onChange={(e) => setTon(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {ASSISTANT_TONES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="studio-safe"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Operatör Güvencesi
            </label>
            <select
              id="studio-safe"
              value={onlem}
              onChange={(e) => setOnlem(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {OPERATOR_SAFEGUARDS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-teal-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Proje Kartı Hazırlanıyor...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                Proje Kartını Oluştur
              </>
            )}
          </button>
        </div>
      </form>

      {/* Sağ: Üretilen Proje Tasarım Kartı */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
        {card && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                AI Operatör Proje Tasarımı
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-teal-500" />
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Özeti Kopyala
                  </>
                )}
              </button>
            </div>

            <h4 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              {card.proje_adi}
            </h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {card.slogan}
            </p>

            {/* 3 Etki Göstergesi */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] font-medium text-slate-500">
                  Toplumsal Fayda
                </div>
                <div className="mt-0.5 text-lg font-extrabold text-teal-600 dark:text-teal-400">
                  %{card.metrikler?.toplumsal_fayda}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] font-medium text-slate-500">
                  Kullanım Keyfi
                </div>
                <div className="mt-0.5 text-lg font-extrabold text-violet-600 dark:text-violet-400">
                  %{card.metrikler?.kullanim_keyfi}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] font-medium text-slate-500">
                  Güvenilirlik
                </div>
                <div className="mt-0.5 text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                  %{card.metrikler?.guvenilirlik_skoru}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs sm:text-sm">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  Nasıl Çalışır?
                </div>
                <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.nasil_calisir}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3.5 dark:border-amber-500/25 dark:bg-amber-500/10">
                <div className="font-bold text-amber-900 dark:text-amber-300">
                  Dikkat Edilecek Durum
                </div>
                <p className="mt-1 leading-relaxed text-amber-900/90 dark:text-amber-200">
                  {card.olasi_risk_senaryosu}
                </p>
              </div>

              <div className="rounded-2xl border border-teal-200/80 bg-teal-50/60 p-3.5 dark:border-teal-500/25 dark:bg-teal-500/10">
                <div className="flex items-center gap-1.5 font-bold text-teal-900 dark:text-teal-300">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Yapay Zeka Operatörünün Dokunuşu
                </div>
                <p className="mt-1 leading-relaxed text-teal-900/90 dark:text-teal-200">
                  {card.operator_dokunusu}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950">
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  Örnek Kullanıcı Deneyimi
                </div>
                <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.ornek_deneyim}
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-2xl bg-indigo-50/80 p-3 text-xs font-semibold text-indigo-900 dark:bg-indigo-500/15 dark:text-indigo-200">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>{card.operator_ipucu}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

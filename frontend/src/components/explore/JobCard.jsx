import React from "react";
import {
  Activity,
  Award,
  CheckCircle2,
  Clock,
  Database,
  MessageSquareHeart,
  Play,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

// Kategoriye göre ikon ve renk teması eşleştirmesi
export const CATEGORY_STYLES = {
  "Veri Temizleme": {
    icon: Database,
    badge:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30",
    iconBox:
      "from-teal-500 to-cyan-500 shadow-teal-500/20",
    borderHover: "hover:border-teal-400 dark:hover:border-teal-400/60",
    button:
      "bg-teal-600 hover:bg-teal-500 text-white",
    softBox:
      "border-teal-100 bg-teal-50/50 dark:border-teal-500/20 dark:bg-teal-950/20",
  },
  "Model İzleme": {
    icon: Activity,
    badge:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
    iconBox:
      "from-indigo-600 to-blue-500 shadow-indigo-500/20",
    borderHover: "hover:border-indigo-400 dark:hover:border-indigo-400/60",
    button:
      "bg-indigo-600 hover:bg-indigo-500 text-white",
    softBox:
      "border-indigo-100 bg-indigo-50/50 dark:border-indigo-500/20 dark:bg-indigo-950/20",
  },
  "Prompt Denetimi": {
    icon: MessageSquareHeart,
    badge:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
    iconBox:
      "from-violet-600 to-purple-500 shadow-violet-500/20",
    borderHover: "hover:border-violet-400 dark:hover:border-violet-400/60",
    button:
      "bg-violet-600 hover:bg-violet-500 text-white",
    softBox:
      "border-violet-100 bg-violet-50/50 dark:border-violet-500/20 dark:bg-violet-950/20",
  },
  "Veri Güvenliği/Etik": {
    icon: ShieldCheck,
    badge:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    iconBox:
      "from-amber-500 to-orange-500 shadow-amber-500/20",
    borderHover: "hover:border-amber-400 dark:hover:border-amber-400/60",
    button:
      "bg-amber-600 hover:bg-amber-500 text-white",
    softBox:
      "border-amber-100 bg-amber-50/50 dark:border-amber-500/20 dark:bg-amber-950/20",
  },
};

const DEFAULT_STYLE = CATEGORY_STYLES["Veri Temizleme"];

/**
 * Yapay Zeka Operatörlüğünün 4 temel çalışma alanını jargonsuz tanıtan iş kartı bileşeni.
 */
export default function JobCard({ card, completion, onStartTask }) {
  const style = CATEGORY_STYLES[card.kategori] || DEFAULT_STYLE;
  const Icon = style.icon;
  const isCompletedCorrect = Boolean(completion?.dogru_mu);
  const isAttempted = Boolean(completion);

  return (
    <article
      className={`group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/95 sm:p-7 ${style.borderHover}`}
    >
      <div>
        {/* Üst etiketler: Kategori ve tamamlanma durumu */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${style.badge}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {card.kategori}
          </span>

          {isCompletedCorrect ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Award className="h-3.5 w-3.5" />
              Rozet Kazanıldı (+{completion.kazanilan_puan} P)
            </span>
          ) : isAttempted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              Denendi • Tekrar Açık
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Clock className="h-3 w-3" />3 dk Sıfır Kod
            </span>
          )}
        </div>

        {/* Başlık ve kısa özet */}
        <div className="mt-4 flex items-start gap-3.5">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${style.iconBox}`}
          >
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold leading-snug text-slate-900 dark:text-white sm:text-xl">
              {card.baslik}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {card.kisa_ozet}
            </p>
          </div>
        </div>

        {/* Tam olarak ne yapar? */}
        <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/90 p-4 dark:border-slate-800/90 dark:bg-slate-950/60">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Operatör Bu Rolde Ne Yapar?
          </span>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
            {card.ne_yapar}
          </p>
        </div>

        {/* Gerçek hayat senaryosu */}
        <div className={`mt-3.5 rounded-2xl border p-4 ${style.softBox}`}>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
            <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            Günlük Hayattan Gerçek Senaryo
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {card.gunluk_senaryo}
          </p>
        </div>

        {/* Araçlar ve Beceriler */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Wrench className="h-3 w-3" />
              Kullandığı Araçlar
            </span>
            <ul className="mt-1.5 space-y-1">
              {card.kullanilan_araclar.map((arac) => (
                <li
                  key={arac}
                  className="rounded-lg bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
                >
                  {arac}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3 w-3" />
              Kazanılan Beceriler
            </span>
            <ul className="mt-1.5 space-y-1">
              {card.kazanilan_beceriler.map((beceri) => (
                <li
                  key={beceri}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                  {beceri}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Alt Eylem Butonu: Dene ve Gör */}
      <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onStartTask(card)}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold shadow-sm transition ${style.button}`}
        >
          <Play className="h-4 w-4 fill-current" />
          {isCompletedCorrect
            ? "Dene ve Gör Görevini Tekrar İncele"
            : "Dene ve Gör: 3 Dakikalık Mini Görevi Başlat"}
        </button>
      </div>
    </article>
  );
}

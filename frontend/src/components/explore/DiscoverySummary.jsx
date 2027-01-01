import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  LogIn,
  ShieldCheck,
  Sparkles,
  UserPlus,
  XCircle,
} from "lucide-react";

/**
 * Mini görev sonunda ve Keşif sayfasında gösterilen
 * "Sen bu görevi yaparken bir YZ Operatörü gibi düşündün!" rozet ve yönlendirme bileşeni.
 */
export default function DiscoverySummary({
  variant = "modal",
  result,
  isAuthenticated = false,
  user = null,
  cards = [],
  completions = {},
  nextCard = null,
  onNextTask = null,
  onCloseModal,
}) {
  // 1) Modal İçi Anlık Görev Geri Bildirimi ve Operatör Rozeti Görünümü
  if (variant === "modal" && result) {
    const isCorrect = Boolean(result.dogru_mu);

    return (
      <div className="mt-5 space-y-4">
        {/* Doğru / Yanlış Sonuç ve Operatör Düşünce Rozeti Kartı */}
        <div
          className={`rounded-2xl border-2 p-5 shadow-sm ${
            isCorrect
              ? "border-emerald-400 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-white dark:border-emerald-500/50 dark:from-emerald-950/45 dark:via-teal-950/30 dark:to-slate-900"
              : "border-amber-400 bg-gradient-to-br from-amber-50 via-orange-50/60 to-white dark:border-amber-500/50 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold text-white ${
                  isCorrect ? "bg-emerald-600" : "bg-rose-600"
                }`}
              >
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Doğru Karar
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    Yanlış / Eksik Karar (Doğru Seçenek: {result.dogru_secenek_id})
                  </>
                )}
              </span>

              {isCorrect && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-3 py-1 text-xs font-extrabold text-white">
                  <Award className="h-3.5 w-3.5" />
                  Sen bu görevi yaparken bir YZ Operatörü gibi düşündün!
                </span>
              )}
            </div>

            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-slate-800 shadow-sm dark:bg-slate-800 dark:text-slate-100">
              +{result.kazanilan_puan} Keşif Puanı
            </span>
          </div>

          {/* Sade Türkçe Geri Bildirim */}
          <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-800 dark:text-slate-100">
            {result.geri_bildirim}
          </p>

          {/* Kritik Operatör İpucu */}
          <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white/90 p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
            <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <strong className="font-bold text-slate-900 dark:text-white">
                Operatör İpucu:{" "}
              </strong>
              {result.operator_ipucu}
            </div>
          </div>

          {result.mesaj && (
            <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-400">
              {result.mesaj}
            </p>
          )}

          {/* Sonraki Görev ve Kartlara Dön Aksiyonları */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/70 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onCloseModal}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Tüm Kartlara Dön
            </button>

            {onNextTask && nextCard && (
              <button
                type="button"
                onClick={onNextTask}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-indigo-500 sm:text-sm"
              >
                Sonraki Görev ({nextCard.kategori})
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Kayıtlı Kullanıcı Puan Kaydı Bilgisi veya Misafir Yumuşak Yönlendirme */}
        {isAuthenticated ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 px-4 py-3 text-xs dark:border-indigo-500/30 dark:bg-indigo-950/30">
            <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <span>
                {result.puan_kaydedildi
                  ? `İlerlemen profiline kaydedildi${
                      typeof result.guncel_toplam_puan === "number"
                        ? ` (Toplam Puanın: ${result.guncel_toplam_puan})`
                        : "."
                    }`
                  : "Bu görevin tam puanı daha önce profiline işlendiği için pratik modunda değerlendirildi."}
              </span>
            </div>
            <Link
              to="/ogrenci"
              onClick={onCloseModal}
              className="inline-flex items-center gap-1 font-bold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              Öğrenci Paneline Git
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-teal-200/90 bg-teal-50/60 p-4 dark:border-teal-500/25 dark:bg-teal-950/25">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold text-teal-900 dark:text-teal-200">
                  Puanlarını ve Operatör Rozetlerini Kaydetmek İster misin?
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Üye olmadan tüm kartları özgürce deneyebilirsin. Dilersen
                  ücretsiz öğrenci hesabı açarak puanlarını biriktirebilir ve
                  uzmanlık karneni görebilirsin.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  to="/kayit"
                  state={{ from: "/kesif" }}
                  onClick={onCloseModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-teal-500"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Ücretsiz Kayıt Ol
                </Link>
                <Link
                  to="/giris"
                  state={{ from: "/kesif" }}
                  onClick={onCloseModal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Giriş Yap
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2) Sayfa Üstü/Altı Genel Keşif Özeti ve Rozet İlerlemesi Görünümü
  const totalCount = cards.length || 4;
  const completedEntries = Object.values(completions);
  const badgeCount = completedEntries.filter((item) => item?.dogru_mu).length;
  const totalEarnedPoints = completedEntries.reduce(
    (acc, item) => acc + (Number(item?.kazanilan_puan) || 0),
    0
  );

  return (
    <section
      aria-label="Keşif İlerlemesi ve Özet Rozeti"
      className="rounded-3xl border border-teal-200/90 bg-gradient-to-r from-teal-50/90 via-white to-indigo-50/80 p-6 shadow-sm dark:border-teal-500/25 dark:from-teal-950/30 dark:via-slate-900 dark:to-indigo-950/30 sm:p-7"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-3 py-1 text-xs font-extrabold text-white shadow-sm">
              <Award className="h-3.5 w-3.5" />
              {badgeCount > 0
                ? "Sen bu görevi yaparken bir YZ Operatörü gibi düşündün!"
                : "Keşif Rozetlerini Toplamaya Hazır mısın?"}
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-700 shadow-sm dark:bg-slate-800 dark:text-slate-200">
              {badgeCount} / {totalCount} Operatör Rozeti • {totalEarnedPoints} Puan
            </span>
          </div>

          <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            {badgeCount === totalCount
              ? "Tebrikler! 4 Temel Yapay Zeka Operatörü Rolünü de Sıfır Kodla Deneyimledin"
              : badgeCount > 0
              ? "Harika Gidiyorsun! Diğer İş Kartlarındaki Mini Görevleri de Dene"
              : "Her İş Kartının Altındaki 3 Dakikalık Mini Görevle Kendini Test Et"}
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {isAuthenticated
              ? `${user?.full_name || "Öğrenci"} olarak tamamladığın görev puanları profiline otomatik işlenir. İstersen hap ders notları ve kriz simülasyonları için Öğrenci Paneline geçebilirsin.`
              : "Hiçbir kod yazmadan gerçek krizlerde nasıl karar alındığını gördün. İlerlemeni kalıcı hale getirmek, hap ders notlarına ulaşmak ve uzmanlık tahmin karneni açmak için dilediğin an ücretsiz hesap oluşturabilirsin."}
          </p>

          {/* 4 Kart Rozet Durum Çubuğu */}
          {cards.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {cards.map((card) => {
                const status = completions[card.mini_gorev_id];
                const unlocked = Boolean(status?.dogru_mu);
                return (
                  <span
                    key={card.id}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                      unlocked
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-slate-200 bg-white/80 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    }`}
                  >
                    {unlocked ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 opacity-60" />
                    )}
                    {card.kategori}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Sağ Aksiyon Alanı */}
        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
          {isAuthenticated ? (
            <Link
              to="/ogrenci"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500"
            >
              <GraduationCap className="h-4 w-4" />
              2. Kapı: Öğrenci Paneline Geç
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/kayit"
                state={{ from: "/kesif" }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-500"
              >
                <UserPlus className="h-4 w-4" />
                İlerlememi Kaydet (Kayıt Ol)
              </Link>
              <Link
                to="/giris"
                state={{ from: "/kesif" }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogIn className="h-3.5 w-3.5" />
                Hesabım Var, Giriş Yap
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

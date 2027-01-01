import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileSearch,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { apiClient } from "../../api/client.js";
import DiscoverySummary from "./DiscoverySummary.jsx";
import { CATEGORY_STYLES } from "./JobCard.jsx";

// Veri Güvenliği mini görevinde kişisel verileri sıfır kodla maskeleme önizlemesi
function maskPersonalDataPreview(line) {
  return line
    .replace(/Mehmet Kaya/g, "[AD_SOYAD]")
    .replace(/\b\d{11}\b/g, "[TC_KIMLIK]")
    .replace(/0\d{3}\s?\d{3}\s?\d{2}\s?\d{2}/g, "[TELEFON]");
}

/**
 * Her kategoriye özel sıfır kodlu etkileşimli veri inceleme masası.
 */
function InteractiveWorkspace({ task }) {
  const [flaggedRows, setFlaggedRows] = useState({});
  const [maskPreviewOn, setMaskPreviewOn] = useState(false);
  const [highlightHallucination, setHighlightHallucination] = useState(false);
  const [showThresholdAlert, setShowThresholdAlert] = useState(true);

  useEffect(() => {
    setFlaggedRows({});
    setMaskPreviewOn(false);
    setHighlightHallucination(false);
    setShowThresholdAlert(true);
  }, [task?.id]);

  if (!task) return null;

  // 1) Veri Temizleme: Satırlara tıklayarak bozuk/tekrar kayıtları işaretleme
  if (task.kart_id === "veri-temizleme") {
    return (
      <div className="rounded-2xl border border-teal-200/80 bg-teal-50/40 p-4 dark:border-teal-500/25 dark:bg-slate-950/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-teal-800 dark:text-teal-300">
            Sıfır Kodlu Veri Kalite Masası
          </span>
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            Şüpheli gördüğün satırlara tıklayıp işaretleyebilirsin
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {task.veri_ornegi.map((row, index) => {
            const isFlagged = Boolean(flaggedRows[index]);
            const hasAnomaly =
              row.includes("Tekrar") ||
              row.includes("???") ||
              row.includes("-");
            return (
              <button
                key={row}
                type="button"
                onClick={() =>
                  setFlaggedRows((prev) => ({ ...prev, [index]: !prev[index] }))
                }
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left font-mono text-xs transition ${
                  isFlagged
                    ? "border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-500/60 dark:bg-amber-950/40 dark:text-amber-100"
                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                <span>{row}</span>
                <span
                  className={`shrink-0 rounded-lg px-2 py-0.5 font-sans text-[11px] font-bold ${
                    isFlagged
                      ? hasAnomaly
                        ? "bg-amber-200/80 text-amber-900 dark:bg-amber-500/30 dark:text-amber-200"
                        : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {isFlagged
                    ? hasAnomaly
                      ? "Anomali Yakalandı"
                      : "Temiz Satır"
                    : "İncele"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2) Model İzleme: Canlı doğruluk çubukları ve kritik eşik simülasyonu
  if (task.kart_id === "model-izleme") {
    return (
      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-500/25 dark:bg-slate-950/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
            Canlı Model İzleme Gösterge Paneli
          </span>
          <button
            type="button"
            onClick={() => setShowThresholdAlert((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-indigo-500"
          >
            <AlertTriangle className="h-3 w-3" />
            {showThresholdAlert ? "Güvenli Eşik Çizgisi: %85 (Açık)" : "Güvenli Eşiği Göster"}
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {task.veri_ornegi.map((row) => {
            const match = row.match(/%(\d+)/);
            const percent = match ? Number(match[1]) : 80;
            const isCritical = percent < 70;
            const isWarning = percent >= 70 && percent < 85;

            return (
              <div
                key={row}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <span>{row}</span>
                  {showThresholdAlert && isCritical && (
                    <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-extrabold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                      Eşik Altı (%85) • Müdahale Gerekli
                    </span>
                  )}
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    style={{ width: `${percent}%` }}
                    className={`h-full rounded-full transition-all ${
                      isCritical
                        ? "bg-rose-500"
                        : isWarning
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 3) Prompt Denetimi: Resmi kaynak ile uydurma (halüsinasyon) yanıtı karşılaştırma
  if (task.kart_id === "prompt-denetimi") {
    return (
      <div className="rounded-2xl border border-violet-200/80 bg-violet-50/40 p-4 dark:border-violet-500/25 dark:bg-slate-950/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-800 dark:text-violet-300">
            Kaynak Doğrulama &amp; Halüsinasyon Denetçisi
          </span>
          <button
            type="button"
            onClick={() => setHighlightHallucination((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-violet-500"
          >
            <FileSearch className="h-3.5 w-3.5" />
            {highlightHallucination
              ? "Tutarsızlık Vurgulandı"
              : "Resmi Belgeyle Karşılaştır"}
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {task.veri_ornegi.map((row) => {
            const isHallucinatedLine = row.includes("Hatalı Yanıt");
            return (
              <div
                key={row}
                className={`rounded-xl border p-3 text-xs leading-relaxed transition ${
                  highlightHallucination && isHallucinatedLine
                    ? "border-rose-400 bg-rose-50 font-semibold text-rose-900 dark:border-rose-500/60 dark:bg-rose-950/40 dark:text-rose-200"
                    : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                {row}
                {highlightHallucination && isHallucinatedLine && (
                  <p className="mt-1 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                    Tespit: Resmi belgede Cumartesi mesaisi hiç geçmiyor (Uydurma bilgi / Halüsinasyon).
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4) Veri Güvenliği/Etik: Tek tıkla KVKK kişisel veri maskeleme simülatörü
  return (
    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-500/25 dark:bg-slate-950/70">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
          KVKK Kişisel Veri Maskeleme Önizleyicisi
        </span>
        <button
          type="button"
          onClick={() => setMaskPreviewOn((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-amber-500"
        >
          {maskPreviewOn ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              Maskeleme Açık (Güvenli)
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Maskeleme Simülasyonunu Dene
            </>
          )}
        </button>
      </div>
      <div className="mt-3 space-y-2">
        {task.veri_ornegi.map((row) => (
          <div
            key={row}
            className={`rounded-xl border p-3 font-mono text-xs leading-relaxed transition ${
              maskPreviewOn
                ? "border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-100"
                : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            }`}
          >
            {maskPreviewOn ? maskPersonalDataPreview(row) : row}
          </div>
        ))}
      </div>
    </div>
  );
}

// Backend MiniGorevTamamlaResponse JSON alanlarını güvenli biçimde eşleştir
function normalizeEvaluationResponse(raw) {
  const payload = raw && typeof raw === "object" && raw.data ? raw.data : raw;
  if (!payload || typeof payload !== "object") return null;

  return {
    gorev_id: String(payload.gorev_id ?? ""),
    secilen_secenek_id: String(payload.secilen_secenek_id ?? ""),
    dogru_secenek_id: String(payload.dogru_secenek_id ?? ""),
    dogru_mu: Boolean(payload.dogru_mu),
    kazanilan_puan: Number(payload.kazanilan_puan ?? 0),
    geri_bildirim: String(payload.geri_bildirim ?? ""),
    operator_ipucu: String(payload.operator_ipucu ?? ""),
    puan_kaydedildi: Boolean(payload.puan_kaydedildi),
    guncel_toplam_puan:
      typeof payload.guncel_toplam_puan === "number"
        ? payload.guncel_toplam_puan
        : null,
    mesaj: String(payload.mesaj ?? ""),
  };
}

/**
 * Sıfır kodlu 3 dakikalık etkileşimli "Dene ve Gör" mini görev penceresi.
 */
export default function TryAndSeeModal({
  card,
  task,
  isLoadingTask,
  taskError,
  savedCompletion,
  isAuthenticated,
  user,
  nextCard,
  onNextTask,
  onClose,
  onRetryFetch,
  onEvaluated,
}) {
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [evaluationResult, setEvaluationResult] = useState(null);
  const modalBodyRef = useRef(null);
  const resultSectionRef = useRef(null);

  // Yalnızca aktif kart veya görev değiştiğinde formu sıfırla
  // (savedCompletion güncellendiğinde sonucu sıfırlamaması için bağımlılıktan çıkarıldı)
  useEffect(() => {
    setSelectedOptionId(savedCompletion?.secilen_secenek_id || "");
    setEvaluationResult(null);
    setSubmitError("");
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id, task?.id]);

  // Yanıt geldiğinde sonuç kartına otomatik kaydır (mobil ve küçük ekranlar için)
  useEffect(() => {
    if (!evaluationResult) return;
    const timer = window.setTimeout(() => {
      resultSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [evaluationResult]);

  // ESC tuşu ile güvenli kapatma
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!card) return null;

  const style = CATEGORY_STYLES[card.kategori] || CATEGORY_STYLES["Veri Temizleme"];
  const alreadyRewardedFullScore = Boolean(
    isAuthenticated && savedCompletion?.dogru_mu && savedCompletion?.puan_kaydedildi
  );

  async function handleSubmit(event) {
    event.preventDefault();
    if (!task || !selectedOptionId || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      // Aynı görevden tam puan daha önce kaydedildiyse mükerrer puan eklememek için pratik modunda doğrula
      const shouldRecordToProfile = isAuthenticated && !alreadyRewardedFullScore;
      const response = await apiClient.post(
        `/api/icerik/mini-gorevler/${task.id}/tamamla`,
        { secenek_id: selectedOptionId },
        { auth: shouldRecordToProfile }
      );
      const normalized = normalizeEvaluationResponse(response);
      if (!normalized) {
        throw new Error("Sunucudan geçerli bir değerlendirme yanıtı alınamadı.");
      }
      setEvaluationResult(normalized);
      onEvaluated(task.id, normalized);
    } catch (err) {
      setSubmitError(
        err?.message || "Yanıt değerlendirilirken bir sorun oluştu. Lütfen tekrar dene."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="try-and-see-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalBodyRef}
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7"
      >
        {/* Üst Başlık ve Kapat Butonu */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${style.badge}`}
              >
                {card.kategori}
              </span>
              {task && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Clock className="h-3 w-3" />~{task.tahmini_sure_dk} dk • {task.zorluk}
                </span>
              )}
            </div>
            <h2
              id="try-and-see-title"
              className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl"
            >
              {task?.baslik || `${card.baslik} — Dene ve Gör`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Yükleniyor / Hata / Görev İçeriği */}
        {isLoadingTask ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
            <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
              Mini görev masası hazırlanıyor...
            </p>
          </div>
        ) : taskError ? (
          <div className="my-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center dark:border-rose-500/30 dark:bg-rose-950/30">
            <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">
              {taskError}
            </p>
            <button
              type="button"
              onClick={onRetryFetch}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Tekrar Yükle
            </button>
          </div>
        ) : task ? (
          <div className="mt-5 space-y-5">
            {/* Vaka Senaryosu */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-teal-500" />
                Vaka Durumu
              </span>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {task.senaryo}
              </p>
            </div>

            {/* Sıfır Kodlu Etkileşimli İnceleme Alanı */}
            <InteractiveWorkspace task={task} />

            {/* Operatör Karar Sorusu ve Seçenekler */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                {task.soru}
              </h3>

              <div className="space-y-2.5">
                {task.secenekler.map((option) => {
                  const isSelected = selectedOptionId === option.id;
                  const isEvaluated = Boolean(evaluationResult);
                  const isCorrectOption =
                    isEvaluated &&
                    evaluationResult.dogru_secenek_id === option.id;
                  const isWrongSelected =
                    isEvaluated &&
                    isSelected &&
                    !evaluationResult.dogru_mu;

                  let optionStyle =
                    "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700";
                  if (isCorrectOption) {
                    optionStyle =
                      "border-emerald-400 bg-emerald-50/80 dark:border-emerald-500/60 dark:bg-emerald-950/30";
                  } else if (isWrongSelected) {
                    optionStyle =
                      "border-amber-400 bg-amber-50/80 dark:border-amber-500/60 dark:bg-amber-950/30";
                  } else if (isSelected) {
                    optionStyle =
                      "border-teal-500 bg-teal-50/60 ring-2 ring-teal-500/20 dark:border-teal-400 dark:bg-teal-950/30";
                  }

                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${optionStyle}`}
                    >
                      <input
                        type="radio"
                        name={`mini-gorev-${task.id}`}
                        value={option.id}
                        checked={isSelected}
                        onChange={() => {
                          setSelectedOptionId(option.id);
                          if (evaluationResult) {
                            setEvaluationResult(null);
                          }
                        }}
                        className="sr-only"
                      />
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isCorrectOption
                            ? "bg-emerald-600 text-white"
                            : isSelected
                            ? "bg-teal-600 text-white"
                            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {option.id}
                      </span>
                      <span className="flex-1 text-xs font-medium leading-relaxed text-slate-800 dark:text-slate-100 sm:text-sm">
                        {option.metin}
                      </span>
                      {isCorrectOption && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </label>
                  );
                })}
              </div>

              {submitError && (
                <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  {submitError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Kartlara Dön
                </button>
                <button
                  type="submit"
                  disabled={!selectedOptionId || isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Değerlendiriliyor...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Kararımı Uygula
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Değerlendirme Sonucu ve Özet Rozet */}
            {evaluationResult && (
              <div ref={resultSectionRef} className="scroll-mt-4">
                <DiscoverySummary
                  variant="modal"
                  result={evaluationResult}
                  isAuthenticated={isAuthenticated}
                  user={user}
                  nextCard={nextCard}
                  onNextTask={onNextTask}
                  onCloseModal={onClose}
                />
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Gamepad2,
  HelpCircle,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { apiClient } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import JobCard from "../components/explore/JobCard.jsx";
import TryAndSeeModal from "../components/explore/TryAndSeeModal.jsx";
import DiscoverySummary from "../components/explore/DiscoverySummary.jsx";

const CATEGORY_FILTERS = [
  "Tümü",
  "Veri Temizleme",
  "Model İzleme",
  "Prompt Denetimi",
  "Veri Güvenliği/Etik",
];

function getStorageKey(userId) {
  return `ypz_kesif_ilerleme_${userId || "misafir"}`;
}

function readStoredCompletions(userId) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * 1. Kapı: Keşif Modu ve Sıfır Kodlu "Dene ve Gör" Mini Simülasyon Sayfası.
 */
export default function ExplorePage() {
  const { user, isAuthenticated, refreshProfile } = useAuth();

  const [cards, setCards] = useState([]);
  const [isLoadingCards, setIsLoadingCards] = useState(true);
  const [cardsError, setCardsError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tümü");

  // Tamamlanan mini görev rozet durumları (kullanıcı veya misafir bazlı)
  const [completions, setCompletions] = useState(() =>
    readStoredCompletions(user?.id)
  );

  // Aktif "Dene ve Gör" modal durumu ve görev önbelleği
  const [activeCard, setActiveCard] = useState(null);
  const [taskCache, setTaskCache] = useState({});
  const [isLoadingTask, setIsLoadingTask] = useState(false);
  const [taskError, setTaskError] = useState("");

  useEffect(() => {
    setCompletions(readStoredCompletions(user?.id));
  }, [user?.id]);

  // Keşif iş kartlarını arka uçtan çek
  const fetchDiscoveryCards = useCallback(async () => {
    setIsLoadingCards(true);
    setCardsError("");
    try {
      const data = await apiClient.get("/api/icerik/kesif-kartlari", {
        auth: false,
      });
      setCards(Array.isArray(data) ? data : []);
    } catch (err) {
      setCardsError(
        err?.message ||
          "Keşif iş kartları yüklenemedi. Arka uç servisinin çalıştığından emin olun."
      );
    } finally {
      setIsLoadingCards(false);
    }
  }, []);

  useEffect(() => {
    fetchDiscoveryCards();
  }, [fetchDiscoveryCards]);

  // Seçilen iş kartının mini görevini getir (önbellekte varsa tekrar istek atmaz)
  const fetchMiniTask = useCallback(
    async (gorevId) => {
      if (!gorevId) return;
      if (taskCache[gorevId]) {
        setTaskError("");
        return;
      }

      setIsLoadingTask(true);
      setTaskError("");
      try {
        const taskData = await apiClient.get(
          `/api/icerik/mini-gorevler/${gorevId}`,
          { auth: false }
        );
        setTaskCache((prev) => ({ ...prev, [gorevId]: taskData }));
      } catch (err) {
        setTaskError(
          err?.message || "Mini görev senaryosu yüklenirken bir hata oluştu."
        );
      } finally {
        setIsLoadingTask(false);
      }
    },
    [taskCache]
  );

  const handleStartTask = useCallback(
    (card) => {
      setActiveCard(card);
      fetchMiniTask(card.mini_gorev_id);
    },
    [fetchMiniTask]
  );

  const handleCloseModal = useCallback(() => {
    setActiveCard(null);
    setTaskError("");
  }, []);

  // Mini görev değerlendirildiğinde yerel rozet durumunu ve öğrenci profil puanını senkronize et
  const handleTaskEvaluated = useCallback(
    (gorevId, result) => {
      setCompletions((prev) => {
        const existing = prev[gorevId];
        // Daha önce doğru çözülmüşse tam puan/rozet kazanımını koru
        const keepPreviousBadge = Boolean(existing?.dogru_mu && !result.dogru_mu);
        const nextEntry = keepPreviousBadge
          ? existing
          : {
              dogru_mu: result.dogru_mu,
              kazanilan_puan: Math.max(
                Number(existing?.kazanilan_puan) || 0,
                Number(result.kazanilan_puan) || 0
              ),
              secilen_secenek_id: result.secilen_secenek_id,
              puan_kaydedildi: Boolean(
                existing?.puan_kaydedildi || result.puan_kaydedildi
              ),
            };

        const updated = { ...prev, [gorevId]: nextEntry };
        try {
          window.localStorage.setItem(
            getStorageKey(user?.id),
            JSON.stringify(updated)
          );
        } catch {
          // Tarayıcı depolama kotası doluysa sessizce devam et
        }
        return updated;
      });

      if (isAuthenticated && result.puan_kaydedildi && result.kazanilan_puan > 0) {
        refreshProfile().catch(() => {});
      }
    },
    [isAuthenticated, refreshProfile, user?.id]
  );

  const filteredCards = useMemo(() => {
    if (selectedCategory === "Tümü") return cards;
    return cards.filter((card) => card.kategori === selectedCategory);
  }, [cards, selectedCategory]);

  const activeTask = activeCard ? taskCache[activeCard.mini_gorev_id] : null;

  // Sıradaki görevi hesapla (önce henüz doğru tamamlanmamış sonraki kart, yoksa listedeki bir sonraki kart)
  const nextCard = useMemo(() => {
    if (!activeCard || cards.length <= 1) return null;
    const currentIndex = cards.findIndex((c) => c.id === activeCard.id);
    if (currentIndex === -1) return null;

    for (let offset = 1; offset < cards.length; offset += 1) {
      const candidate = cards[(currentIndex + offset) % cards.length];
      if (!completions[candidate.mini_gorev_id]?.dogru_mu) {
        return candidate;
      }
    }
    return cards[(currentIndex + 1) % cards.length];
  }, [activeCard, cards, completions]);

  return (
    <div className="relative overflow-hidden">
      {/* Yumuşak dekoratif ışık vurguları */}
      <div className="pointer-events-none absolute -left-24 top-8 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl dark:bg-teal-500/10" />
      <div className="pointer-events-none absolute -right-24 top-32 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/10" />

      <div className="relative mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        {/* Üst Gezinme Çubuğu */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ana Sayfaya Dön
          </Link>

          <Link
            to="/eglence"
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50/80 px-3.5 py-2 text-xs font-bold text-violet-700 transition hover:bg-violet-100 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Mini AI Oyunlarını da Keşfet
          </Link>
        </div>

        {/* Giriş Bölümü: Yapay Zeka Operatörlüğü Nedir? */}
        <section className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/95 sm:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                <Compass className="h-3.5 w-3.5" />
                1. Kapı • Keşif Modu • Sıfır Kodlu Deneyim
              </span>

              <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Yapay Zeka Operatörlüğü Nedir?
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                Bir uçağın güvenli uçuşu için pilot kabini ne kadar kritikse,
                yapay zeka sistemlerinin doğru, adil ve güvenli çalışması için
                de{" "}
                <strong className="font-bold text-slate-900 dark:text-white">
                  Yapay Zeka Operatörü
                </strong>{" "}
                o kadar kritiktir. Sıfırdan karmaşık matematiksel algoritmalar
                yazmak yerine; yapay zekayı besleyen veriyi temizler, canlı
                performansı izler, yönergeleri (prompt) denetler ve kişisel veri
                güvenliğini korur.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-500" />
                  Teknik Jargon Yok
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-500" />
                  Kod Yazmadan Gerçek Vaka Deneyimi
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-500" />4 Temel
                  Operatör Rolü
                </span>
              </div>
            </div>

            {/* Sağ Bilgi Kutusu: Nasıl Çalışır? */}
            <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/90 to-cyan-50/50 p-5 dark:border-teal-500/25 dark:from-teal-950/40 dark:to-slate-950 lg:col-span-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                <HelpCircle className="h-4 w-4" />
                3 Adımda Nasıl Deneyimlersin?
              </div>
              <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
                    1
                  </span>
                  <span>Aşağıdaki 4 gerçek iş kartını ve günlük vaka örneklerini incele.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
                    2
                  </span>
                  <span>
                    Kartın altındaki <strong>&ldquo;Dene ve Gör&rdquo;</strong>{" "}
                    butonuyla 3 dakikalık sıfır kodlu masayı aç.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
                    3
                  </span>
                  <span>
                    Kararını ver, anında geri bildirim ve operatör rozetini kazan!
                  </span>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Kategori Filtresi ve Başlık */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                <Sparkles className="h-5 w-5 text-teal-500" />
                4 Somut İş Kartı ile Mesleği Tanı
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Her kart yapay zeka operasyonlarındaki gerçek bir uzmanlık görevini temsil eder.
              </p>
            </div>

            {/* Kategori Sekmeleri */}
            <div
              role="tablist"
              aria-label="İş kartı kategorileri"
              className="flex flex-wrap gap-1.5"
            >
              {CATEGORY_FILTERS.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-teal-600 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kartlar Yüklenme / Hata / Liste Durumu */}
          {isLoadingCards ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
              <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
              <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
                Keşif iş kartları yükleniyor...
              </p>
            </div>
          ) : cardsError ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50/80 p-8 text-center dark:border-rose-500/30 dark:bg-rose-950/30">
              <p className="text-sm font-bold text-rose-800 dark:text-rose-200">
                {cardsError}
              </p>
              <button
                type="button"
                onClick={fetchDiscoveryCards}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-500"
              >
                <RefreshCw className="h-4 w-4" />
                Yeniden Dene
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {filteredCards.map((card) => (
                <JobCard
                  key={card.id}
                  card={card}
                  completion={completions[card.mini_gorev_id]}
                  onStartTask={handleStartTask}
                />
              ))}
            </div>
          )}
        </section>

        {/* Keşif Özet Rozeti ve Yumuşak Kayıt/Öğrenci Yönlendirme Alanı */}
        {!isLoadingCards && !cardsError && (
          <DiscoverySummary
            variant="page"
            isAuthenticated={isAuthenticated}
            user={user}
            cards={cards}
            completions={completions}
          />
        )}
      </div>

      {/* Etkileşimli "Dene ve Gör" Mini Görev Modalı */}
      {activeCard && (
        <TryAndSeeModal
          card={activeCard}
          task={activeTask}
          isLoadingTask={isLoadingTask}
          taskError={taskError}
          savedCompletion={completions[activeCard.mini_gorev_id]}
          isAuthenticated={isAuthenticated}
          user={user}
          nextCard={nextCard}
          onNextTask={nextCard ? () => handleStartTask(nextCard) : null}
          onClose={handleCloseModal}
          onRetryFetch={() => fetchMiniTask(activeCard.mini_gorev_id)}
          onEvaluated={handleTaskEvaluated}
        />
      )}
    </div>
  );
}

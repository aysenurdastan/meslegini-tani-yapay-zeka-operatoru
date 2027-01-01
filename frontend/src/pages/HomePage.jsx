import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Database,
  Eye,
  Gamepad2,
  GraduationCap,
  HeartHandshake,
  MessageSquareHeart,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const OPERATOR_PILLARS = [
  {
    id: "veri",
    label: "Veriyi Hazırlama",
    icon: Database,
    accent: "text-teal-600 bg-teal-50 dark:text-teal-300 dark:bg-teal-500/15",
    title: "Modeli temiz ve doğru örneklerle beslemek",
    before:
      "Karışık ve hatalı etiketlenmiş fotoğraflarla eğitilen bir bitki uygulaması, papatyayı zararlı ot sanabilir.",
    after:
      "Yapay Zeka Operatörü hatalı örnekleri ayıklar ve veri setini dengeler; uygulama bitkileri güvenle tanır.",
  },
  {
    id: "prompt",
    label: "Doğru Yönerge",
    icon: MessageSquareHeart,
    accent:
      "text-indigo-600 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-500/15",
    title: "Yapay zekanın dilini insana uyarlamak",
    before:
      "Sınırları çizilmemiş bir eğitim botu, ilkokul öğrencisine ağır akademik terimlerle dolu karmaşık bir yanıt verebilir.",
    after:
      "Operatör net ve sıcak sistem yönergeleri (prompt) tasarlar; asistan her yaşa uygun, anlaşılır bir rehbere dönüşür.",
  },
  {
    id: "gozetim",
    label: "Kalite Gözetimi",
    icon: Eye,
    accent:
      "text-violet-600 bg-violet-50 dark:text-violet-300 dark:bg-violet-500/15",
    title: "Yanılmaları fark edip nazikçe düzeltmek",
    before:
      "Yapay zeka bazen bilmediği bir konuda bile çok eminmiş gibi yanlış bilgi (halüsinasyon) üretebilir.",
    after:
      "Operatör doğruluk filtreleri kurar; model emin olmadığında tahmin yürütmek yerine güvenilir kaynağa yönlendirir.",
  },
  {
    id: "etik",
    label: "Güven & Etik",
    icon: HeartHandshake,
    accent:
      "text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/15",
    title: "Gizliliği ve adil kararları korumak",
    before:
      "Kullanıcıların paylaştığı ad, telefon veya özel notlar filtrelenmezse gizlilik riski oluşabilir.",
    after:
      "Operatör kişisel verileri otomatik maskeler; sistemin herkese adil, şeffaf ve güvenli davranmasını sağlar.",
  },
];

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [selectedPillarId, setSelectedPillarId] = useState("veri");

  const activePillar =
    OPERATOR_PILLARS.find((p) => p.id === selectedPillarId) ||
    OPERATOR_PILLARS[0];

  return (
    <div className="relative overflow-hidden">
      {/* Yumuşak ve sıcak arka plan ışık geçişleri */}
      <div className="pointer-events-none absolute -left-24 top-6 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl dark:bg-teal-500/10" />
      <div className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15" />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Üst Asimetrik Karşılama & Etkileşimli Operatör Dokunuşu Kartı */}
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm dark:border-indigo-500/30 dark:bg-slate-900/90 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-teal-500" />
              Geleceğin Mesleğini Yakından Tanı
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Yapay Zekaya Yön Veren{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-500 to-teal-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-teal-300">
                İnsan Dokunuşu
              </span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Yapay zeka kendi başına sihirli bir kutu değildir; doğru veriyi
              seçen, anlaşılır yönergeler kuran ve etik sınırları koruyan bir{" "}
              <strong className="font-bold text-slate-900 dark:text-white">
                Yapay Zeka Operatörüne
              </strong>{" "}
              ihtiyaç duyar. Sıfır kodla bölümü keşfet, derslerinde ustalaş ya da
              her yaşa uygun mini AI oyunlarıyla hemen dene.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/kesif"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500"
              >
                Bölümü Keşfetmeye Başla
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/eglence"
                className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-white px-5 py-3 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50 dark:border-violet-500/30 dark:bg-slate-900 dark:text-violet-300 dark:hover:bg-slate-800"
              >
                <Gamepad2 className="h-4 w-4" />
                Mini Oyunlar &amp; Atölye
              </Link>
            </div>
          </div>

          {/* Sağ: Etkileşimli "AI Operatörü Ne Yapar?" Deneyim Kartı */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-md shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-none sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Bir AI Operatörünün 4 Temel Dokunuşu
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Tıkla &amp; İncele
                </span>
              </div>

              {/* 4 Sekme */}
              <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {OPERATOR_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  const active = pillar.id === activePillar.id;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => setSelectedPillarId(pillar.id)}
                      className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-indigo-400 bg-indigo-50/70 shadow-sm dark:border-indigo-400/60 dark:bg-indigo-500/15"
                          : "border-slate-200/80 bg-slate-50/60 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${pillar.accent}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {pillar.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Seçili Dokunuşun Önce / Sonra Karşılaştırması */}
              <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-950/80">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {activePillar.title}
                </h2>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-amber-200/80 bg-white p-3 dark:border-amber-500/20 dark:bg-slate-900">
                    <span className="inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                      Operatör Olmadan Önce
                    </span>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {activePillar.before}
                    </p>
                  </div>

                  <div className="rounded-xl border border-teal-200/90 bg-white p-3 dark:border-teal-500/25 dark:bg-slate-900">
                    <span className="inline-block rounded-md bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-800 dark:bg-teal-500/15 dark:text-teal-300">
                      Operatör Dokunuşuyla
                    </span>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {activePillar.after}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* İki Ana Kapı Seçimi */}
        <section
          aria-label="Yolculuk Kapıları"
          className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          {/* 1. Kapı: Keşif Modu */}
          <article className="group flex flex-col justify-between rounded-3xl border border-teal-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md dark:border-teal-500/25 dark:bg-slate-900/90 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                  1. Kapı • Keşif Modu
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Üyeliksiz • Sıfır Kod
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-sm">
                  <Compass className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                    Bölümü Tanı &amp; Dene ve Gör
                  </h2>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Bölüm adayları ve merak eden herkes için sade rehber
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Teknik terimlerde boğulmadan bir Yapay Zeka Operatörünün hangi
                alanlarda çalıştığını incele ve mini senaryolarda kendi kararını
                dene.
              </p>

              <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />
                  <span>Anlaşılır iş kartları ve gerçek hayat örnekleri</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />
                  <span>Kod gerektirmeyen mini deneyim görevleri</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />
                  <span>Kayıt olmadan hemen başlama imkanı</span>
                </li>
              </ul>
            </div>

            <div className="mt-7">
              <Link
                to="/kesif"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-500"
              >
                1. Kapıdan Gir: Bölümü Keşfet
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>

          {/* 2. Kapı: Öğrenci Yol Arkadaşı */}
          <article className="group flex flex-col justify-between rounded-3xl border border-indigo-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-indigo-500/25 dark:bg-slate-900/90 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  2. Kapı • Öğrenci Yol Arkadaşı
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {isAuthenticated ? "Oturum Açık" : "Kişisel Gelişim Paneli"}
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-sm">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                    Hap Notlar, Simülasyon &amp; Karne
                  </h2>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Öğrenciler için adım adım uzmanlaşma alanı
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Özet ders notlarıyla konuları pekiştir, 3 kademeli ipucu
                desteğiyle vaka simülasyonları çöz ve derin öğrenme (MLP)
                modeliyle uzmanlık yatkınlığını keşfet.
              </p>

              <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-500" />
                  <span>Pratik hap ders notları ve ipuçlu vaka simülatörü</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-500" />
                  <span>4 boyutta yetkinlik geri bildirimi</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-500" />
                  <span>MLP uzmanlık tahmini ve kişisel operatör karnesi</span>
                </li>
              </ul>
            </div>

            <div className="mt-7">
              {isAuthenticated ? (
                <Link
                  to="/ogrenci"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-500"
                >
                  2. Kapıdan Gir: Paneline Devam Et ({user?.full_name})
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    to="/ogrenci"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-500"
                  >
                    2. Kapıdan Gir (Giriş Yap)
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/kayit"
                    state={{ from: "/ogrenci" }}
                    className="inline-flex items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                  >
                    Kayıt Ol
                  </Link>
                </div>
              )}
            </div>
          </article>
        </section>

        {/* Her Yaşa Uygun AI Oyun & Tasarım Atölyesi Kartı */}
        <section aria-label="Eğlence ve Oyun Atölyesi" className="mt-8">
          <div className="rounded-3xl border border-violet-200/90 bg-gradient-to-r from-violet-50/90 via-white to-teal-50/80 p-6 shadow-sm dark:border-violet-500/25 dark:from-violet-950/30 dark:via-slate-900 dark:to-teal-950/25 sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                  <Gamepad2 className="h-3.5 w-3.5" />
                  Her Yaşa Uygun • Eğlence &amp; Keşif Alanı
                </span>

                <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                  Oynayarak Öğren: AI Mini Oyunlar &amp; Fikir Atölyesi
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Kelime bloklarıyla en doğru yönergeyi kurduğun{" "}
                  <strong>Prompt Ressamı</strong>, şaşırtıcı bilgiler arasında
                  yapay zeka kurmacalarını yakaladığın{" "}
                  <strong>Doğruluk Dedektifi</strong>,{" "}
                  <strong>Veri Ayıklama Oyunu</strong> ve kendi sevimli AI
                  projeni kurgulayabileceğin <strong>Fikir Atölyesi</strong>{" "}
                  seni bekliyor.
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    🎨 Prompt Ressamı
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    🔍 Doğruluk Dedektifi
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    🌱 Veri Ayıklama Oyunu
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    <Wand2 className="h-3.5 w-3.5 text-violet-500" />
                    AI Fikir Atölyesi
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <Link
                  to="/eglence"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-teal-500 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 lg:w-auto"
                >
                  <Gamepad2 className="h-4 w-4" />
                  Oyunlara ve Atölyeye Geç
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

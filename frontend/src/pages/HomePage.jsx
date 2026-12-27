import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Compass,
  GraduationCap,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Üst Karşılama Alanı */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          İki Kapılı Etkileşimli Meslek ve Yetkinlik Platformu
        </div>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
          Mesleğini Tanı:{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-cyan-400">
            Yapay Zeka Operatörü
          </span>
        </h1>

        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
          Yapay zeka sistemlerini sahada izleyen, halüsinasyon ve veri kayması
          krizlerine müdahale eden operatörlerin dünyasına adım at. Sana uygun
          kapıyı seçerek yolculuğuna başla.
        </p>
      </section>

      {/* İki Kapılı Seçim Kartları */}
      <section
        aria-label="Kapı Seçimi"
        className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8"
      >
        {/* 1. KAPI: KEŞİF MODU */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-cyan-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-400 hover:shadow-md dark:border-cyan-500/25 dark:bg-slate-900 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                1. Kapı • Keşif Modu
              </span>
              <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
                Üyeliksiz • Sıfır Kod
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-300">
                <Compass className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                  Bölümü Tanı &amp; Dene ve Gör
                </h2>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Bölüm adayları ve meraklılar için hızlı deneyim kapısı
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Hiçbir teknik ön bilgiye veya kayda ihtiyaç duymadan bir Yapay
              Zeka Operatörünün günlük sorumluluklarını keşfet ve gerçekçi mini
              vakalarda ilk kararını ver.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span>Sadeleştirilmiş meslek ve görev kartları</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span>Sıfır kodlu &ldquo;Dene ve Gör&rdquo; mini simülasyon görevleri</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span>Anında geri bildirimle operatör refleksini test etme</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-2">
            <Link
              to="/kesif"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-500"
            >
              1. Kapıdan Gir: Bölümü Keşfet
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </article>

        {/* 2. KAPI: ÖĞRENCİ YOL ARKADAŞI MODU */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-indigo-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-indigo-500/30 dark:bg-slate-900 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                2. Kapı • Öğrenci Yol Arkadaşı
              </span>
              <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
                {isAuthenticated ? "Oturum Açık" : "Öğrenci Oturumu"}
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                  Eğitim, Kriz Simülatörü &amp; Karne
                </h2>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Mevcut öğrenciler için kişisel gelişim ve uzmanlık merkezi
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Derslerini hap notlarla pekiştir, Gemini destekli canlı kriz
              senaryolarını 3 kademeli ipucu motoruyla çöz ve derin öğrenme (MLP)
              modeliyle uzmanlık profilini çıkar.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>Odaklı hap ders notları ve pratik operatör kontrol listeleri</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>Gemini API tabanlı kriz simülasyonları ve 3 kademeli ipucu</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>Keras MLP modeliyle uzmanlık tahmini ve operatör karnesi</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-2">
            {isAuthenticated ? (
              <Link
                to="/ogrenci"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                2. Kapıdan Gir: Paneline Devam Et ({user?.full_name})
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  to="/ogrenci"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                >
                  2. Kapıdan Gir (Giriş Yap)
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/kayit"
                  state={{ from: "/ogrenci" }}
                  className="inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
                >
                  Kayıt Ol
                </Link>
              </div>
            )}
          </div>
        </article>
      </section>

      {/* Alt Mimari Özeti */}
      <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 dark:text-white">
            <BookOpen className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            Modüler Hap İçerik
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Karmaşık teoriler yerine sahada doğrudan karşılığı olan operatör
            bilgi kartları ve hızlı görevler.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 dark:text-white">
            <ShieldAlert className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Canlı Kriz Yönetimi
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Üretim ortamındaki yapay zeka arızalarını teşhis edip 3 kademeli
            ipucu desteğiyle çözme pratiği.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 dark:text-white">
            <BrainCircuit className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            MLP Uzmanlık Tahmini
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Simülasyon performans metriklerinden en yatkın olduğun operatör
            uzmanlık dalını tahmin eden derin öğrenme modeli.
          </p>
        </div>
      </section>
    </div>
  );
}

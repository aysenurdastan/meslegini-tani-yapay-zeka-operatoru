import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import { ArrowLeft, Compass, GraduationCap, ShieldCheck } from "lucide-react";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function DiscoveryGatePlaceholder() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-3xl border border-cyan-200 bg-white p-8 shadow-sm dark:border-cyan-500/30 dark:bg-slate-900">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
          <Compass className="h-3.5 w-3.5" />
          1. Kapı • Keşif Modu
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          Keşif Modu Girişi Hazır
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Meslek kartları ve sıfır kodlu &ldquo;Dene ve Gör&rdquo; mini simülasyon arayüzü
          bir sonraki fazda (Faz 6) bu rota üzerinde açılacaktır.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          İki Kapılı Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}

function StudentGatePlaceholder() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-3xl border border-indigo-200 bg-white p-8 shadow-sm dark:border-indigo-500/30 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            <GraduationCap className="h-3.5 w-3.5" />
            2. Kapı • Öğrenci Yol Arkadaşı
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            JWT Oturumu Doğrulandı
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          Hoş geldin, {user?.full_name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Korumalı öğrenci oturumun aktif ({user?.email}). Hap ders notları,
          kriz simülatörü ve MLP operatör karnesi ekranları Faz 7 ve Faz 8
          kapsamında bu panelde yer alacaktır.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          İki Kapılı Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
        Sayfa Bulunamadı
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Aradığınız adres mevcut değil veya taşınmış olabilir.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
      >
        <ArrowLeft className="h-4 w-4" />
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/giris" element={<LoginPage />} />
          <Route path="/kayit" element={<RegisterPage />} />
          <Route path="/kesif" element={<DiscoveryGatePlaceholder />} />
          <Route
            path="/ogrenci"
            element={
              <ProtectedRoute>
                <StudentGatePlaceholder />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200/80 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Mesleğini Tanı: Yapay Zeka Operatörü — Güvenli ve Modüler Eğitim Platformu
      </footer>
    </div>
  );
}

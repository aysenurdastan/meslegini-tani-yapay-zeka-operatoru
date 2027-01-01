import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import {
  ArrowLeft,
  Gamepad2,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import FunModePage from "./pages/FunModePage.jsx";
import ExplorePage from "./pages/ExplorePage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function StudentGatePlaceholder() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-3xl border border-indigo-200/90 bg-white p-8 shadow-sm dark:border-indigo-500/25 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            <GraduationCap className="h-3.5 w-3.5" />
            2. Kapı • Öğrenci Yol Arkadaşı
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
            <ShieldCheck className="h-4 w-4" />
            Oturum Doğrulandı
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
          Hoş geldin, {user?.full_name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Öğrenci oturumun aktif ({user?.email}). Hap ders notları, vaka
          simülatörü ve MLP operatör karnesi ekranları Faz 7 ve Faz 8
          kapsamında bu panelde yer alacaktır.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana Sayfaya Dön
          </Link>
          <Link
            to="/eglence"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-teal-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
          >
            <Gamepad2 className="h-4 w-4" />
            Mini Oyunları Dene
          </Link>
        </div>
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
        Aradığınız sayfa mevcut değil veya taşınmış olabilir.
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
    <div className="bg-studio-dots flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 transition-colors dark:bg-[#0B1020] dark:text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/giris" element={<LoginPage />} />
          <Route path="/kayit" element={<RegisterPage />} />
          <Route path="/kesif" element={<ExplorePage />} />
          <Route path="/eglence" element={<FunModePage />} />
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
      <footer className="border-t border-slate-200/70 bg-white/60 py-5 text-center text-xs text-slate-500 backdrop-blur dark:border-slate-800/80 dark:bg-[#0B1020]/80 dark:text-slate-400">
        Mesleğini Tanı: Yapay Zeka Operatörü — Her Yaşa Uygun Modern Eğitim ve Deneyim Platformu
      </footer>
    </div>
  );
}

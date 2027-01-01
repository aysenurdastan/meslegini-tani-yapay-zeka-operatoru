import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Compass,
  Gamepad2,
  GraduationCap,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import BrandLogo from "./BrandLogo.jsx";

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
      isActive
        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
    }`;

  const funLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
      isActive
        ? "bg-gradient-to-r from-violet-600 to-teal-500 text-white shadow-sm"
        : "bg-violet-50/90 text-violet-700 hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:hover:bg-violet-500/25"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#0B1020]/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="group flex items-center gap-3 text-slate-900 dark:text-white"
        >
          <BrandLogo />
          <div className="leading-tight">
            <span className="block text-[11px] font-semibold tracking-wide text-indigo-600 dark:text-teal-400">
              Mesleğini Tanı
            </span>
            <span className="block text-sm font-extrabold tracking-tight sm:text-base">
              Yapay Zeka Operatörü
            </span>
          </div>
        </Link>

        {/* Masaüstü Gezinme */}
        <nav className="hidden items-center gap-1.5 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Ana Sayfa
          </NavLink>
          <NavLink to="/kesif" className={navLinkClass}>
            <Compass className="h-4 w-4 text-teal-500" />
            Keşif Modu
          </NavLink>
          <NavLink to="/ogrenci" className={navLinkClass}>
            <GraduationCap className="h-4 w-4 text-indigo-500" />
            Öğrenci Modu
          </NavLink>
          <NavLink to="/eglence" className={funLinkClass}>
            <Gamepad2 className="h-4 w-4" />
            Eğlence &amp; Oyun
          </NavLink>
        </nav>

        {/* Sağ Aksiyonlar */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Aydınlık temaya geç" : "Koyu temaya geç"}
            title={isDark ? "Aydınlık temaya geç" : "Koyu temaya geç"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/ogrenci"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <span className="h-2 w-2 rounded-full bg-teal-500" />
                <span className="max-w-[130px] truncate">{user?.full_name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/80 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Çıkış
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/giris"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogIn className="h-4 w-4" />
                Giriş Yap
              </Link>
              <Link
                to="/kayit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                <UserPlus className="h-4 w-4" />
                Kayıt Ol
              </Link>
            </div>
          )}
        </div>

        {/* Mobil Kontroller */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/eglence"
            onClick={() => setMenuOpen(false)}
            className="inline-flex items-center gap-1 rounded-xl bg-violet-100 px-2.5 py-1.5 text-xs font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Oyunlar
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Aydınlık temaya geç" : "Koyu temaya geç"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Menüyü aç/kapat"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobil Açılır Menü */}
      {menuOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0B1020] lg:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink
              to="/"
              end
              onClick={() => setMenuOpen(false)}
              className={navLinkClass}
            >
              Ana Sayfa
            </NavLink>
            <NavLink
              to="/kesif"
              onClick={() => setMenuOpen(false)}
              className={navLinkClass}
            >
              <Compass className="h-4 w-4 text-teal-500" />
              1. Kapı: Keşif Modu
            </NavLink>
            <NavLink
              to="/ogrenci"
              onClick={() => setMenuOpen(false)}
              className={navLinkClass}
            >
              <GraduationCap className="h-4 w-4 text-indigo-500" />
              2. Kapı: Öğrenci Modu
            </NavLink>
            <NavLink
              to="/eglence"
              onClick={() => setMenuOpen(false)}
              className={funLinkClass}
            >
              <Gamepad2 className="h-4 w-4" />
              Eğlence &amp; AI Mini Oyunlar
            </NavLink>
          </div>

          <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <div className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                  Hesap:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {user?.full_name}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Çıkış Yap
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/giris"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 dark:border-slate-800 dark:text-slate-200"
                >
                  <LogIn className="h-4 w-4" />
                  Giriş Yap
                </Link>
                <Link
                  to="/kayit"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white"
                >
                  <UserPlus className="h-4 w-4" />
                  Kayıt Ol
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

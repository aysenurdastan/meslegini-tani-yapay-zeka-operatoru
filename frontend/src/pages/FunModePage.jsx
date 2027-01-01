import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Database,
  Gamepad2,
  Palette,
  SearchCheck,
  Wand2,
} from "lucide-react";
import PromptCraftGame from "../components/fun/PromptCraftGame.jsx";
import TruthDetectiveGame from "../components/fun/TruthDetectiveGame.jsx";
import DataSorterGame from "../components/fun/DataSorterGame.jsx";
import CreativeProjectStudio from "../components/fun/CreativeProjectStudio.jsx";

const ACTIVITIES = [
  {
    id: "prompt",
    label: "Prompt Ressamı",
    sub: "Kelime Yapbozu",
    icon: Palette,
  },
  {
    id: "detective",
    label: "Doğruluk Dedektifi",
    sub: "Gerçek mi Kurmaca mı?",
    icon: SearchCheck,
  },
  {
    id: "sorter",
    label: "Veri Bahçesi",
    sub: "Ayıklama Oyunu",
    icon: Database,
  },
  {
    id: "studio",
    label: "AI Fikir Atölyesi",
    sub: "Proje Tasarla",
    icon: Wand2,
  },
];

export default function FunModePage() {
  const [activeId, setActiveId] = useState("prompt");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Ana Sayfaya Dön
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3.5 py-1 text-xs font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
          <Gamepad2 className="h-3.5 w-3.5" />
          Her Yaşa Uygun • Sıfır Kodla AI Deneyimi
        </span>
      </div>

      <header className="mt-6 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Eğlence &amp;{" "}
          <span className="bg-gradient-to-r from-violet-600 to-teal-500 bg-clip-text text-transparent dark:from-violet-400 dark:to-teal-300">
            AI Keşif Oyunları
          </span>
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          Bir Yapay Zeka Operatörü gibi düşünmeyi küçük, keyifli oyunlarla dene
          veya kendi faydalı yapay zeka projeni adım adım kurgula.
        </p>
      </header>

      {/* 4 Etkinlik Seçici Kartlar */}
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ACTIVITIES.map((act) => {
          const Icon = act.icon;
          const selected = activeId === act.id;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => setActiveId(act.id)}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition ${
                selected
                  ? "border-violet-500 bg-gradient-to-br from-violet-600 to-teal-500 text-white shadow-sm"
                  : "border-slate-200/90 bg-white text-slate-800 hover:border-violet-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  selected ? "text-white" : "text-violet-600 dark:text-teal-400"
                }`}
              />
              <span className="mt-1 text-sm font-extrabold">{act.label}</span>
              <span
                className={`text-[11px] font-medium ${
                  selected
                    ? "text-white/85"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {act.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Seçili Oyun / Atölye Alanı */}
      <div className="mt-8">
        {activeId === "prompt" && <PromptCraftGame />}
        {activeId === "detective" && <TruthDetectiveGame />}
        {activeId === "sorter" && <DataSorterGame />}
        {activeId === "studio" && <CreativeProjectStudio />}
      </div>
    </div>
  );
}

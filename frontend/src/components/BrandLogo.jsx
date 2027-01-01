import React from "react";

/**
 * Yapay Zeka Operatörü için özel tasarlanmış geometrik marka logosu:
 * İnsan denetimini simgeleyen yumuşak yörünge halkası ve merkezdeki bağlantılı nöral yıldız.
 */
export default function BrandLogo({ size = "md" }) {
  const dimensions =
    size === "lg" ? "h-12 w-12 rounded-2xl" : "h-10 w-10 rounded-xl";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center bg-gradient-to-tr from-indigo-600 via-violet-500 to-teal-400 p-[1.5px] shadow-sm shadow-indigo-500/20 ${dimensions}`}
      aria-hidden="true"
    >
      <span className="flex h-full w-full items-center justify-center rounded-[inherit] bg-white/95 dark:bg-slate-950/90">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-6 w-6"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="ypzLogoGrad"
              x1="4"
              y1="4"
              x2="28"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
          {/* İnsan-odaklı denetim yörüngesi */}
          <circle
            cx="16"
            cy="16"
            r="11"
            stroke="url(#ypzLogoGrad)"
            strokeWidth="2"
            strokeDasharray="46 8"
            strokeLinecap="round"
          />
          {/* Nöral bağlantı çizgileri */}
          <path
            d="M16 8.5L22 19.5H10L16 8.5Z"
            stroke="url(#ypzLogoGrad)"
            strokeWidth="1.6"
            strokeLinejoin="round"
            opacity="0.7"
          />
          {/* Merkez AI kıvılcımı */}
          <path
            d="M16 11.5L17.4 14.6L20.5 16L17.4 17.4L16 20.5L14.6 17.4L11.5 16L14.6 14.6L16 11.5Z"
            fill="url(#ypzLogoGrad)"
          />
          {/* 3 Operatör Düğümü */}
          <circle cx="16" cy="7.5" r="2" fill="#6366F1" />
          <circle cx="22.8" cy="19.8" r="2" fill="#14B8A6" />
          <circle cx="9.2" cy="19.8" r="2" fill="#8B5CF6" />
        </svg>
      </span>
    </span>
  );
}

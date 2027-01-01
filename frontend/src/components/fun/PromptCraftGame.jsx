import React, { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Palette, Sparkles, Star } from "lucide-react";

const MISSIONS = [
  {
    id: "gokkusagi",
    badge: "Görev 1 / 3",
    title: "8 Yaşındaki Çocuğa Gökkuşağını Anlat",
    goal: "Meraklı bir ilkokul öğrencisine gökkuşağının nasıl oluştuğunu hem doğru hem de hayal gücünü besleyen sade bir dille açıkla.",
    options: {
      role: [
        { id: "r1", text: "Sevecen Bilim Hikayecisi", best: true },
        { id: "r2", text: "Akademik Fizik Profesörü", best: false },
      ],
      tone: [
        { id: "t1", text: "8 yaşa uygun, merak uyandıran ve sıcak", best: true },
        { id: "t2", text: "Resmi, formüllü ve teknik terimli", best: false },
      ],
      format: [
        { id: "f1", text: "En fazla 2 kısa ve akılda kalıcı cümle", best: true },
        { id: "f2", text: "Uzun paragraflar halinde detaylı rapor", best: false },
      ],
    },
    previews: {
      perfect:
        "\"Güneş ışığı yağmur damlalarının içinden geçerken saklambaç oynar ve içindeki yedi güzel rengi gökyüzüne bir köprü gibi serer! Her yağmur sonrası Güneş açtığında bu renkli sürprizi yakalayabilirsin.\"",
      partial:
        "\"Güneş ışınları atmosferdeki su damlacıklarında kırılıp yansıdığında renk tayfı oluşur. Yağmurdan sonra gökyüzünde yedi renkli bir yay olarak görünür.\"",
      weak:
        "\"Elektromanyetik spektrumun görünür dalga boyları meteorolojik hidrometeor yüzeylerinde dispersiyon ve iç yansımaya uğrayarak 42 derecelik optik yay oluşturur.\"",
    },
  },
  {
    id: "sifre",
    badge: "Görev 2 / 3",
    title: "Büyüklerimize Korkutmadan Şifre Güvenliği Öğret",
    goal: "Akıllı telefon kullanmaya yeni başlayan bir aile büyüğümüze güçlü şifre seçmenin kolay bir yolunu samimi dille anlat.",
    options: {
      role: [
        { id: "r1", text: "Sabırlı Dijital Rehber", best: true },
        { id: "r2", text: "Sert Siber Güvenlik Denetçisi", best: false },
      ],
      tone: [
        { id: "t1", text: "Güven veren, günlük hayattan örnekli", best: true },
        { id: "t2", text: "Korkutucu uyarılar ve İngilizce kısaltmalar", best: false },
      ],
      format: [
        { id: "f1", text: "3 kolay adımda uygulanabilir öneri", best: true },
        { id: "f2", text: "Karmaşık kriptografi kuralları listesi", best: false },
      ],
    },
    previews: {
      perfect:
        "\"1) Doğum tarihi yerine sevdiğiniz bir anıyı birleştirin (Örn: Bahcedeki3KirmiziGul!). 2) Her kapıya ayrı anahtar kullandığımız gibi önemli hesaplara farklı şifre koyun. 3) Şifrenizi kimseyle mesajla paylaşmayın.\"",
      partial:
        "\"Şifrenizde büyük harf, küçük harf ve rakam kullanmanız gerekir. Doğum tarihinizi şifre yapmayın ve iki aşamalı doğrulamayı açın.\"",
      weak:
        "\"UYARI! Brute-force ve phishing saldırılarına karşı minimum 16 karakterli yüksek entropili alfanümerik hash kombinasyonları kullanmazsanız verileriniz çalınır!\"",
    },
  },
  {
    id: "doga",
    badge: "Görev 3 / 3",
    title: "Aile İçin Hafta Sonu Doğa Yürüyüşü Listesi",
    goal: "Çocuklarıyla kısa bir orman yürüyüşüne çıkacak aileye güvenli ve keyifli bir sırt çantası kontrol listesi hazırla.",
    options: {
      role: [
        { id: "r1", text: "Deneyimli Doğa ve Aile Rehberi", best: true },
        { id: "r2", text: "Ekstrem Dağcılık Eğitmeni", best: false },
      ],
      tone: [
        { id: "t1", text: "Neşeli, pratik ve güvenlik odaklı", best: true },
        { id: "t2", text: "Zorlu hayatta kalma kampı üslubu", best: false },
      ],
      format: [
        { id: "f1", text: "Kısa işaretli 4 temel çanta maddesi", best: true },
        { id: "f2", text: "30 kalemlik ağır kamp ekipmanı tablosu", best: false },
      ],
    },
    previews: {
      perfect:
        "\"• Kişi başı bol su ve sağlıklı atıştırmalıklar\n• Hava değişimine karşı ince yağmurluk ve şapka\n• Yara bandı içeren mini ilk yardım kesesi\n• Çocuklarla yaprakları incelemek için küçük bir büyüteç!\"",
      partial:
        "\"Yanınıza su, yiyecek, yedek kıyafet ve ilk yardım malzemeleri almayı unutmayın. Telefonunuzun şarjı tam olsun.\"",
      weak:
        "\"20 metrelik statik tırmanış ipi, magnezyum ateş başlatıcı, su arıtma tableti, uyku tulumu ve 12 kiloluk taktik sırt çantası olmadan yola çıkmayın.\"",
    },
  },
];

export default function PromptCraftGame() {
  const [missionIdx, setMissionIdx] = useState(0);
  const [selected, setSelected] = useState({
    role: "r1",
    tone: "t2",
    format: "f2",
  });

  const mission = MISSIONS[missionIdx];

  const stars = useMemo(() => {
    const rOk = mission.options.role.find((o) => o.id === selected.role)?.best;
    const tOk = mission.options.tone.find((o) => o.id === selected.tone)?.best;
    const fOk = mission.options.format.find(
      (o) => o.id === selected.format
    )?.best;
    return [rOk, tOk, fOk].filter(Boolean).length;
  }, [mission, selected]);

  const previewText =
    stars === 3
      ? mission.previews.perfect
      : stars === 2
        ? mission.previews.partial
        : mission.previews.weak;

  const handleNextMission = () => {
    const nextIdx = (missionIdx + 1) % MISSIONS.length;
    setMissionIdx(nextIdx);
    setSelected({ role: "r2", tone: "t1", format: "f2" });
  };

  return (
    <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Palette className="h-3.5 w-3.5" />
          {mission.badge} • Prompt Ressamı
        </span>

        <div className="flex items-center gap-1">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`h-5 w-5 transition ${
                s <= stars
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300 dark:text-slate-700"
              }`}
            />
          ))}
          <span className="ml-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
            {stars} / 3 Uyum
          </span>
        </div>
      </div>

      <h3 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
        {mission.title}
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        <strong>Hedef:</strong> {mission.goal}
      </p>

      {/* 3 Yapı Taşı Seçici */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { key: "role", label: "1. Rol Seçimi (Kim?)" },
          { key: "tone", label: "2. Üslup & Kitle (Nasıl?)" },
          { key: "format", label: "3. Biçim & Sınır (Ne Kadar?)" },
        ].map((group) => (
          <div
            key={group.key}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
          >
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {group.label}
            </div>
            <div className="mt-2.5 space-y-2">
              {mission.options[group.key].map((opt) => {
                const active = selected[group.key] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setSelected((prev) => ({ ...prev, [group.key]: opt.id }))
                    }
                    className={`w-full rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? "border-indigo-500 bg-indigo-50 text-indigo-800 shadow-sm dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Canlı AI Yanıt Önizleme */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
            <Sparkles className="h-4 w-4 text-violet-500" />
            Seçtiğin Yönergeye Göre Yapay Zekanın Ürettiği Yanıt:
          </span>
          {stars === 3 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Harika Operatör Yönergesi!
            </span>
          )}
        </div>

        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-100">
          {previewText}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {stars === 3
              ? "3 yapı taşını da hedefe tam uyumlu seçtin! Sıradaki görevi deneyebilirsin."
              : "İpucu: Hedef kitleye en uygun rol, üslup ve uzunluk kombinasyonunu dene."}
          </span>
          <button
            type="button"
            onClick={handleNextMission}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
          >
            Başka Görev Dene
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

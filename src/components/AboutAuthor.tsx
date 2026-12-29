"use client";

import { Code2, Heart, MapPin, Sparkles } from "lucide-react";

interface AboutAuthorProps {
  year: number;
}

export default function AboutAuthor({ year }: AboutAuthorProps) {
  return (
    <section
      id="about-author"
      className="w-full max-w-4xl mx-auto mt-10 px-1"
      aria-label="About Author Lalan Kumar"
    >
      <div className="luxury-border relative overflow-hidden rounded-[2rem] border border-amber-300/25 bg-black/50 p-6 sm:p-9 shadow-2xl backdrop-blur-xl">
        {/* Ambient golden & emerald glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full blur-3xl opacity-30"
          style={{
            background: "linear-gradient(90deg, #f59e0b, #34d399, #f472b6)",
          }}
        />

        {/* 1. Sabse Pehle: Grand Impressive Hindi New Year Wish */}
        <div className="relative z-10 text-center pb-7 border-b border-white/15">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-500/15 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            <span>क्रिएटर की तरफ़ से विशेष शुभकामना</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-emerald-300 mb-4">
            ✨ नव वर्ष {year} की हार्दिक शुभकामनाएँ! ✨
          </h2>

          <p className="mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-slate-100/95">
            “नए साल <strong className="text-amber-300">{year}</strong> की इस सुनहरी शुरुआत पर
            मेरी तरफ़ से आपको और आपके पूरे परिवार को दिल से ढेरों शुभकामनाएँ! ईश्वर करे कि यह नया
            साल आपके जीवन में नई उम्मीदें, अनगिनत खुशियाँ, उत्तम स्वास्थ्य और बड़ी से बड़ी सफलता
            लेकर आए। आपका हर सपना सच हो और आने वाला हर दिन किसी उत्सव की तरह चमके!”
          </p>

          <p className="mt-4 text-xs sm:text-sm font-bold tracking-wider text-amber-200">
            — दिल से शुभकामनाओं सहित, <span className="text-white">ललन कुमार (Lalan Kumar)</span> 💐
          </p>
        </div>

        {/* 2. About Author / Creator Profile */}
        <div className="relative z-10 pt-7 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          {/* Royal Monogram Badge */}
          <div className="relative shrink-0">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-amber-300/60 bg-gradient-to-br from-amber-400/25 via-emerald-500/20 to-purple-600/25 shadow-xl">
              <span className="text-2xl font-black tracking-tight text-amber-200">
                LK
              </span>
            </div>
            <span
              className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-emerald-500 text-black shadow-md"
              title="Verified Creator"
            >
              <Code2 className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Author Bio */}
          <div className="flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                About Author
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-amber-300" />
                Banka, Bihar, India
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              Lalan Kumar{" "}
              <span className="text-base font-semibold text-amber-200/90">
                (ललन कुमार)
              </span>
            </h3>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
              नमस्ते! मैं <strong className="text-white">ललन कुमार</strong> हूँ — बिहार के बाँका से
              एक <strong className="text-amber-200">Electrical Engineering</strong> छात्र और{" "}
              <strong className="text-emerald-300">Web &amp; Android Developer</strong>। मुझे
              टेक्नोलॉजी और क्रिएटिविटी को जोड़कर ऐसे मॉडर्न, तेज़ और फ्री वेब ऐप्स बनाना पसंद है जो
              लोगों के चेहरे पर मुस्कान ला सकें। यह पूरा{" "}
              <strong className="text-white">Happy New Year Evergreen</strong> प्लेटफॉर्म खास तौर
              पर आपके और आपके अपनों के जश्न को यादगार बनाने के लिए बनाया गया है।
            </p>

            {/* Skill & Connect Chips */}
            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-200">
                Next.js &amp; Web Apps
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-200">
                Android Developer
              </span>
              <a
                href="https://github.com/lalankumar99"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-amber-300/35 bg-amber-500/15 px-3.5 py-1 text-[11px] font-bold text-amber-200 transition hover:bg-amber-400/25"
              >
                GitHub ↗
              </a>
              <a
                href="https://www.linkedin.com/in/lalankumarelectrical"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-400/25"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>

        {/* Tiny Signature Footer */}
        <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <span>Crafted with</span>
          <Heart className="h-3.5 w-3.5 text-rose-400 fill-rose-400" />
          <span>by Lalan Kumar • Happy New Year {year}</span>
        </div>
      </div>
    </section>
  );
}

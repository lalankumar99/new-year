export type PosterAspect = "portrait" | "status" | "wide";

export type PhotoFrameStyle = "gold-ring" | "royal-arch" | "soft-card";

export interface PosterAspectConfig {
  id: PosterAspect;
  label: string;
  sublabel: string;
  width: number;
  height: number;
}

export interface PosterTemplate {
  id: string;
  name: string;
  badge: string;
  orientation: "vertical" | "wide";
  imageSrc: string;
  defaultAspect: PosterAspect;
  /** Top & bottom metallic gradient stops for headline & year */
  titleGradient: [string, string, string];
  /** Primary accent color for borders, dividers & photo ring */
  accent: string;
  /** Secondary soft glow color */
  glow: string;
  /** Main quote text color */
  textColor: string;
  /** Subtle muted color for tagline & footer */
  mutedColor: string;
  /** Bottom scrim dark tint for guaranteed readability */
  scrimRgb: string;
  /** Nameplate glass fill */
  plateBg: string;
  /** Default vertical focus for smart cover crop (0 = top, 0.5 = center, 1 = bottom) */
  focalY: number;
}

export interface PosterQuotePreset {
  id: string;
  lang: "hi" | "en";
  label: string;
  headline: string;
  body: string;
}

export const POSTER_ASPECTS: Record<PosterAspect, PosterAspectConfig> = {
  portrait: {
    id: "portrait",
    label: "Poster 4:5",
    sublabel: "1080 × 1350 · Best for WhatsApp & Insta",
    width: 1080,
    height: 1350,
  },
  status: {
    id: "status",
    label: "Status 9:16",
    sublabel: "1080 × 1920 · Full Screen Status",
    width: 1080,
    height: 1920,
  },
  wide: {
    id: "wide",
    label: "Banner 16:9",
    sublabel: "1920 × 1080 · Widescreen HD",
    width: 1920,
    height: 1080,
  },
};

export const POSTER_TEMPLATES: PosterTemplate[] = [
  // ── 6 Vertical DSLR Templates (poster-1.png .. poster-6.png) ──
  {
    id: "poster-1",
    name: "Midnight Fireworks",
    badge: "Bestseller",
    orientation: "vertical",
    imageSrc: "/posters/poster-1.png",
    defaultAspect: "portrait",
    titleGradient: ["#FFF6D1", "#F5C451", "#C98A1C"],
    accent: "#F5C451",
    glow: "rgba(245, 196, 81, 0.45)",
    textColor: "#F8FAFC",
    mutedColor: "#CBD5E1",
    scrimRgb: "5, 10, 22",
    plateBg: "rgba(8, 14, 28, 0.78)",
    focalY: 0.42,
  },
  {
    id: "poster-2",
    name: "Royal Brass Diya",
    badge: "Desi Classic",
    orientation: "vertical",
    imageSrc: "/posters/poster-2.png",
    defaultAspect: "portrait",
    titleGradient: ["#FFF2CC", "#FFB84D", "#D97706"],
    accent: "#FBBF24",
    glow: "rgba(251, 191, 36, 0.45)",
    textColor: "#FFFBEB",
    mutedColor: "#FDE68A",
    scrimRgb: "24, 10, 8",
    plateBg: "rgba(28, 12, 8, 0.80)",
    focalY: 0.55,
  },
  {
    id: "poster-3",
    name: "Velvet Sparkler",
    badge: "Luxury Gold",
    orientation: "vertical",
    imageSrc: "/posters/poster-3.png",
    defaultAspect: "portrait",
    titleGradient: ["#FFF8E1", "#F3C669", "#B7791F"],
    accent: "#F3C669",
    glow: "rgba(243, 198, 105, 0.42)",
    textColor: "#F8FAFC",
    mutedColor: "#D6D3D1",
    scrimRgb: "10, 8, 6",
    plateBg: "rgba(14, 11, 8, 0.82)",
    focalY: 0.35,
  },
  {
    id: "poster-4",
    name: "Himalayan Dawn",
    badge: "Fresh Start",
    orientation: "vertical",
    imageSrc: "/posters/poster-4.png",
    defaultAspect: "portrait",
    titleGradient: ["#FFFFFF", "#FDE68A", "#F59E0B"],
    accent: "#FCD34D",
    glow: "rgba(252, 211, 77, 0.38)",
    textColor: "#FFFFFF",
    mutedColor: "#E2E8F0",
    scrimRgb: "12, 18, 36",
    plateBg: "rgba(12, 19, 38, 0.76)",
    focalY: 0.5,
  },
  {
    id: "poster-5",
    name: "Sky Lanterns",
    badge: "Dreamy Night",
    orientation: "vertical",
    imageSrc: "/posters/poster-5.png",
    defaultAspect: "portrait",
    titleGradient: ["#FFF7D6", "#FBBF24", "#EA580C"],
    accent: "#FBBF24",
    glow: "rgba(251, 191, 36, 0.42)",
    textColor: "#F8FAFC",
    mutedColor: "#CBD5E1",
    scrimRgb: "6, 12, 26",
    plateBg: "rgba(8, 15, 32, 0.80)",
    focalY: 0.48,
  },
  {
    id: "poster-6",
    name: "Emerald Fairy Lights",
    badge: "Royal Glow",
    orientation: "vertical",
    imageSrc: "/posters/poster-6.png",
    defaultAspect: "portrait",
    titleGradient: ["#FFFBEB", "#F5D076", "#CA8A04"],
    accent: "#F5D076",
    glow: "rgba(245, 208, 118, 0.42)",
    textColor: "#F0FDF4",
    mutedColor: "#D1FAE5",
    scrimRgb: "4, 22, 20",
    plateBg: "rgba(4, 24, 22, 0.80)",
    focalY: 0.36,
  },

  // ── 4 Widescreen 16:9 DSLR Templates (wide-1.png .. wide-4.png) ──
  {
    id: "wide-1",
    name: "Skyline Fireworks 16:9",
    badge: "Widescreen",
    orientation: "wide",
    imageSrc: "/posters/wide-1.png",
    defaultAspect: "wide",
    titleGradient: ["#FFF6D1", "#F5C451", "#C98A1C"],
    accent: "#F5C451",
    glow: "rgba(245, 196, 81, 0.45)",
    textColor: "#F8FAFC",
    mutedColor: "#CBD5E1",
    scrimRgb: "5, 10, 22",
    plateBg: "rgba(8, 14, 28, 0.78)",
    focalY: 0.46,
  },
  {
    id: "wide-2",
    name: "Festive Diyas 16:9",
    badge: "Widescreen",
    orientation: "wide",
    imageSrc: "/posters/wide-2.png",
    defaultAspect: "wide",
    titleGradient: ["#FFF2CC", "#FFB84D", "#D97706"],
    accent: "#FBBF24",
    glow: "rgba(251, 191, 36, 0.45)",
    textColor: "#FFFBEB",
    mutedColor: "#FDE68A",
    scrimRgb: "24, 10, 8",
    plateBg: "rgba(28, 12, 8, 0.82)",
    focalY: 0.5,
  },
  {
    id: "wide-3",
    name: "Golden Sunrise 16:9",
    badge: "Widescreen",
    orientation: "wide",
    imageSrc: "/posters/wide-3.png",
    defaultAspect: "wide",
    titleGradient: ["#FFFFFF", "#FDE68A", "#F59E0B"],
    accent: "#FCD34D",
    glow: "rgba(252, 211, 77, 0.4)",
    textColor: "#FFFFFF",
    mutedColor: "#E2E8F0",
    scrimRgb: "12, 18, 36",
    plateBg: "rgba(12, 19, 38, 0.76)",
    focalY: 0.5,
  },
  {
    id: "wide-4",
    name: "Lantern Night 16:9",
    badge: "Widescreen",
    orientation: "wide",
    imageSrc: "/posters/wide-4.png",
    defaultAspect: "wide",
    titleGradient: ["#FFF7D6", "#FBBF24", "#EA580C"],
    accent: "#FBBF24",
    glow: "rgba(251, 191, 36, 0.42)",
    textColor: "#F8FAFC",
    mutedColor: "#CBD5E1",
    scrimRgb: "6, 12, 26",
    plateBg: "rgba(8, 15, 32, 0.80)",
    focalY: 0.48,
  },
];

export const POSTER_QUOTES: PosterQuotePreset[] = [
  {
    id: "hi-royal",
    lang: "hi",
    label: "हिंदी · शुभकामना",
    headline: "नववर्ष की हार्दिक शुभकामनाएँ",
    body: "नया साल आपके जीवन में अपार खुशियाँ, उत्तम स्वास्थ्य और हर कदम पर नई सफलता लेकर आए।",
  },
  {
    id: "hi-shayari",
    lang: "hi",
    label: "हिंदी · शायरी",
    headline: "नया साल मुबारक हो",
    body: "बीते साल की सारी थकान पीछे छूट जाए, नया साल उम्मीदों की नई रोशनी और मुस्कुराहट लाए।",
  },
  {
    id: "hi-family",
    lang: "hi",
    label: "हिंदी · परिवार",
    headline: "सपरिवार नववर्ष मंगलमय हो",
    body: "ईश्वर से प्रार्थना है कि यह नया साल आपके और आपके पूरे परिवार के लिए सुख, शांति और समृद्धि से भरा रहे।",
  },
  {
    id: "en-classic",
    lang: "en",
    label: "English · Classic",
    headline: "Happy New Year",
    body: "May the coming year bring you peace, good health, bold new milestones, and moments worth remembering.",
  },
  {
    id: "en-minimal",
    lang: "en",
    label: "English · Warm",
    headline: "Wishing You a Bright Year Ahead",
    body: "Cheers to fresh beginnings, stronger dreams, and a year filled with happiness and success.",
  },
];

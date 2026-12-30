import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Noto_Sans_Arabic,
  Plus_Jakarta_Sans,
} from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

/** Arabic UI, body & headings */
const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-arabic",
  display: "swap",
});

/** English UI, body & headings */
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

/** English prompt / output display */
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "مهندس البرومبتات الاحترافي | Prompt Engineer Pro",
  description:
    "حوّل فكرتك البسيطة إلى ثمانية برومبتات احترافية جاهزة للنسخ عبر Google Gemini، مخصّصة لـ ChatGPT وClaude وGemini وNotebookLM ومولّدات الصور، مع مكتبة شخصية خاصة تحفظها في متصفحك.",
  applicationName: "مهندس البرومبتات الاحترافي",
  keywords: [
    "هندسة البرومبتات",
    "برومبتات احترافية",
    "أوامر ChatGPT",
    "أوامر Claude",
    "أوامر Gemini",
    "Google Gemini",
    "الذكاء الاصطناعي",
    "prompt engineering",
    "ChatGPT prompts",
    "Claude prompts",
    "Gemini prompts",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#edebe0" },
    { media: "(prefers-color-scheme: dark)", color: "#002623" },
  ],
};

/**
 * Applies the saved theme and language before first paint so there is no
 * flash of the wrong theme/direction. Reads the same keys the
 * StorageService in `src/lib/storageService.ts` uses.
 * Arabic RTL (light theme) is the default when nothing has been saved yet.
 */
const bootstrapScript = `(function(){try{var s=JSON.parse(localStorage.getItem('pep.v1.settings')||'{}');var t=s.theme==='dark'?'dark':'light';var l=s.language==='en'?'en':'ar';var d=document.documentElement;d.classList.toggle('dark',t==='dark');d.lang=l;d.dir=l==='ar'?'rtl':'ltr';}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${notoArabic.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

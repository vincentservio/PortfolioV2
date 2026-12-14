import localFont from "next/font/local";

// Geist Sans, from the same file and with the same settings as the geist
// package's GeistSans, except for the fallback (REVAMP_05.1). next/font's
// generated fallback is a single Arial face sized for regular text, so bold
// text fell back to a thickened Arial Regular about 7% narrower than Geist, and
// the Overview headline re-wrapped when Geist arrived (CLS 0.21 at 1440 × 900).
// The per-weight "Geist Fallback" faces in src/styles/_fonts.scss replace it;
// src/styles/_vars.scss puts them straight after this font in $fontFamilySans.
export const geistSans = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

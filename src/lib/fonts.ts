import localFont from "next/font/local";

// Self-hosted so builds never depend on reaching Google Fonts.
// Poppins and Caveat are licensed under the SIL Open Font License 1.1.
export const poppins = localFont({
  src: [
    { path: "../fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/poppins-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

// Variable font: one file covers weights 400–700.
export const caveat = localFont({
  src: "../fonts/caveat-latin-wght-normal.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-hand",
  fallback: ["cursive"],
});

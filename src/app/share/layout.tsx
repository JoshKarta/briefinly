import type { Metadata } from "next";
import { Caveat, Poppins } from "next/font/google";
import ConvexClientProvider from "@/providers/ConvexClientProvider";
import "../globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"] });
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: "A letter for you · Briefinly",
  description: "Someone wrote you a letter. Break the seal to read it.",
  robots: { index: false, follow: false },
};

export default function ShareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <link rel="icon" href="/briefinly-favicon.png" sizes="any" />
      <body className={`${poppins.className} ${caveat.variable} bg-[#F4EDE2] text-[#2B2118] antialiased`}>
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}

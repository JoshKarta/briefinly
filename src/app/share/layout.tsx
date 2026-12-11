import type { Metadata } from "next";
import { caveat, poppins } from "@/lib/fonts";
import ConvexClientProvider from "@/providers/ConvexClientProvider";
import "../globals.css";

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

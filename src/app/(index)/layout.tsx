import type { Metadata } from "next";
import { Caveat, Poppins } from "next/font/google";
import "../globals.css";
import ConvexClientProvider from "@/providers/ConvexClientProvider";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/providers/Themeprovider";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: "Briefinly — letters meant to be opened",
  description:
    "Write a letter, seal it with wax, and send a link that opens like a real envelope — with replies, confetti and your name only if you want them.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <link rel="icon" href="/briefinly-favicon.png" sizes="any" />
      <body className={`${poppins.className} ${caveat.variable} bg-canvas antialiased`}>
        <ConvexClientProvider>
          <ThemeProvider attribute="class" defaultTheme="system">
            {children}
            <Toaster richColors position="top-right" />
          </ThemeProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}

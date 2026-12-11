import type { Metadata } from "next";
import { Caveat, Poppins } from "next/font/google";
import "../globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/providers/Themeprovider";
import ConvexClientProvider from "@/providers/ConvexClientProvider";
import Dashboard from "./dashboard";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: "Dashboard · Briefinly",
  description: "Write letters and read the replies.",
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <link rel="icon" href="/briefinly-favicon.png" sizes="any" />
      <body className={`${poppins.className} ${caveat.variable} bg-canvas antialiased`}>
        <ConvexClientProvider>
          <ThemeProvider attribute="class" defaultTheme="system">
            <Toaster richColors position="top-center" />
            <Dashboard>{children}</Dashboard>
          </ThemeProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}

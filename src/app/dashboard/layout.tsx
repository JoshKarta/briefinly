import type { Metadata } from "next";
import { caveat, poppins } from "@/lib/fonts";
import "../globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/providers/Themeprovider";
import ConvexClientProvider from "@/providers/ConvexClientProvider";
import Dashboard from "./dashboard";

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

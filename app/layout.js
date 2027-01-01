import { Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ClerkThemeProvider } from "@/components/ClerkThemeProvider";
import Header from "@/components/Header";
import NavigationProgress from "@/components/NavigationProgress";
import { Toaster } from "sonner";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata = {
  title: "Gensync- Ai Advisor",
  description: "AI-powered career advisor, resume builder, ATS analyzer, and interview coach",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${instrumentSerif.variable}`}
    >
      <body className={`${plusJakarta.className} font-sans flex min-h-screen flex-col overflow-x-clip antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ClerkThemeProvider>
            <Suspense fallback={null}>
              <NavigationProgress />
            </Suspense>
            {/* header */}
            <Header />
            <main className="flex-1">{children}</main>
            <Toaster richColors />
            <footer className="border-t bg-muted/40 py-12">
              <div className="container mx-auto px-4 text-center text-muted-foreground">
                <p>© 2026 GensyncAI. All rights reserved.</p>
              </div>
            </footer>
          </ClerkThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

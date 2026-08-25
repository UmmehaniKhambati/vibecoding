import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { ToastProvider } from "@/components/Toaster";

export const metadata: Metadata = {
  title: "Bversity — Medical Inventory",
  description: "Inventory management for a small pharmacy."
};

// Runs BEFORE hydration so the correct theme is painted immediately (no flash).
const themeInit = `(function(){try{var s=localStorage.getItem('bvct-theme');var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="bvct-theme-init" strategy="beforeInteractive">
          {themeInit}
        </Script>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ResponsiveToastProvider } from "@/components/mobile/responsive-toast-provider";
import { Providers } from "@/providers/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Minoa — Notas simples y organizadas",
  description:
    "Organiza tus ideas sin distracciones: notas, etiquetas, favoritos, archivo y papelera en una interfaz limpia y adaptable a cualquier dispositivo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          {children}
          <ResponsiveToastProvider />
        </Providers>
      </body>
    </html>
  );
}

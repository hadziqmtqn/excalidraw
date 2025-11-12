import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import '@excalidraw/excalidraw/index.css';
import { ThemeProvider } from 'next-themes';
import Script from 'next/script';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Excalidraw Self-Hosted - Diagram & Whiteboard",
  description: "Self-hosted Excalidraw untuk membuat diagram dan whiteboard dengan unlimited files. Simpan ke database lokal.",
  keywords: ["Excalidraw", "diagram", "whiteboard", "drawing", "collaboration", "self-hosted"],
  authors: [{ name: "Excalidraw Self-Hosted" }],
};

export default function RootLayout({
  children,
}: Readonly<{
    children: React.ReactNode;
  }>) {
  return (
    <>
      <Script
        src="https://cdn.jsdelivr.net/npm/next-themes@latest/dist/umd/script.js"
          strategy="beforeInteractive"
      />
      <ThemeProvider attribute="class" defaultTheme="system">
        <html lang="en" suppressHydrationWarning>
          <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
          >
            {children}
            <Toaster />
            <SonnerToaster />
          </body>
        </html>
      </ThemeProvider>
    </>
  );
}
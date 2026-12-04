import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";
import { AppStateProvider } from "../components/app-state";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Wrapped'26 — TL'de bir yıl",
  description: "2026 Twitter arşivinin özeti. Verin cihazından hiç çıkmaz.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html lang="tr" className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}

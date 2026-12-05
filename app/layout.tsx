import type { Metadata } from "next";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";
import { AppStateProvider } from "../components/app-state";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: "400",
});

export const metadata: Metadata = {
  title: "Wrapped'26",
  description: "2026'da yazdıklarını ve yılından kalanları keşfet. Arşivin cihazından çıkmaz.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html lang="tr" className={`${instrumentSans.variable} ${instrumentSerif.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}

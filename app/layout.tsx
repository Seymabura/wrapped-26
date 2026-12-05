import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";
import { AppStateProvider } from "../components/app-state";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth", "opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wrapped'26",
  description: "2026'da yazdıklarını ve yılından kalanları keşfet. Arşivin cihazından çıkmaz.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html lang="tr" className={`${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}

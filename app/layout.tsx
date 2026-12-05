import type { Metadata } from "next";
import { connection } from "next/server";
import "./globals.css";
import { AppStateProvider } from "../components/app-state";


export const metadata: Metadata = {
  title: "Wrapped'26",
  description: "2026'da yazdıklarını ve yılından kalanları keşfet. Arşivin cihazından çıkmaz.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}

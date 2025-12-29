import type { Metadata } from "next";
import { Geist, Geist_Mono, Public_Sans } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import coffeeIcon from "@/components/assets/coffee-shop.svg";
import Image from "next/image";
import { Toaster } from "sonner";

const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Notify Me",
  description: "Notify Me",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${publicSans.variable} dark`}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen px-6 pt-4`}
      >
        <header className="flex items-center gap-4">
          <Image src={coffeeIcon.src} alt="Coffee" width={40} height={40} />
          <h1>Coffee Notify</h1>
        </header>
        <main className="pt-10">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}

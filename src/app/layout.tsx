import type { Metadata } from "next";
import { Inter, Sora, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });
const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto-bengali",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "MARATHON-2026 | BANKURA MORNING WALKERS GROUP",
    template: "%s | MARATHON-2026",
  },
  description:
    "Run for Fitness. Run for Unity. Run for Bankura. MARATHON-2026 organized by BANKURA MORNING WALKERS GROUP, Bankura, West Bengal.",
  keywords: [
    "Marathon 2026",
    "Bankura",
    "Bankura Morning Walkers Group",
    "Marathon West Bengal",
    "Run for Bankura",
  ],
  openGraph: {
    title: "MARATHON-2026 | BANKURA MORNING WALKERS GROUP",
    description:
      "Run for Fitness. Run for Unity. Run for Bankura. Register for MARATHON-2026.",
    type: "website",
    locale: "en_IN",
    images: ["/logo/logo.jpg"],
  },
  icons: { icon: "/logo/logo.jpg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${sora.variable} ${notoBengali.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

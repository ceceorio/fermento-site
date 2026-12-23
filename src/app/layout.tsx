import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { SITE_URL, SITE_NOME, imagemDePrevia } from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Fermento Cultural | Gestão Sociocultural e Inteligência Cultural",
  description: "A Fermento Cultural desenvolve projetos, metodologias e sistemas de gestão para transformar ideias culturais, sociais e territoriais em estruturas financiáveis, executáveis e capazes de gerar impacto público.",
  icons: {
    icon: "/favicon.png",
  },
  openGraph: {
    siteName: SITE_NOME,
    locale: "pt_BR",
    type: "website",
    images: [imagemDePrevia()],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

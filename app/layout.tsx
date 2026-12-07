import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plataforma SaaS de Pedidos — Pizzarias e Lanchonetes",
  description:
    "Sistema multitenant de pedidos online, cardápio digital, cozinha e atendimento por WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

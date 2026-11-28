import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "MicroCrédito+ | Sistema Integral de Microcréditos e IA",
  description:
    "Plataforma web fintech orientada a la gestión integral de microcréditos, evaluación crediticia mediante inteligencia artificial, desembolsos, pagos y análisis predictivo.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-[#F3F7FC] text-[#0A1D42] antialiased selection:bg-[#0F62FE] selection:text-white">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/lib/providers";

export const metadata: Metadata = {
  title: "SynkData - Plataforma Digital para Restaurantes | POS, Menú QR y Pagos",
  description: "Administra tu restaurante desde un solo lugar. Menú digital QR, POS inteligente, cocina en tiempo real y pagos con MercadoPago. Empieza gratis.",
  keywords: ["SynkData", "POS restaurante", "menú digital QR", "MercadoPago", "multi-sucursal", "restaurante digital"],
  authors: [{ name: "SynkData" }],
  openGraph: {
    title: "SynkData - Plataforma Digital para Restaurantes",
    description: "Menú digital QR, POS inteligente y pagos con MercadoPago. Empieza gratis hoy.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Nunito:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-nunito antialiased bg-background text-foreground">
        <Providers>
          {children}
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}

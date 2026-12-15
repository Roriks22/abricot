import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../App.scss";

export const metadata: Metadata = {
  title: "Abricot",
  description: "Application de gestion des projets et des tâches.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

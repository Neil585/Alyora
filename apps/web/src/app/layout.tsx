import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Alyora — Accompagnement psychologique augmenté par l’IA',
  description:
    'SaaS européen de suivi émotionnel, matching praticien et préparation de séance avec IA sécurisée.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

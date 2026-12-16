import '@/styles/globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Lyrics Organizer – गीत-संग्रह',
  description: 'Organize your songs by genre, deity, and language',
  manifest: '/manifest.json',
  icons: [
    {
      rel: 'icon',
      type: 'image/png',
      url: '/favicon.ico',
    },
    {
      rel: 'apple-touch-icon',
      url: '/icons/icon-192x192.png',
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,700;1,9..144,400&family=Tiro+Devanagari+Marathi:ital@0;1&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
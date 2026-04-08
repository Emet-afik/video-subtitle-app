import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SubAI · תרגום כתוביות בינה מלאכותית',
  description: 'העלו סרטון, תרגמו עם AI, הורידו עם כתוביות מושלמות',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-dark-bg text-text-primary antialiased">{children}</body>
    </html>
  );
}

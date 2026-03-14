import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Egypt Edu Platform',
  description: 'منصة تعليمية تفاعلية لطلاب المناهج المصرية'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="font-sans">
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </body>
    </html>
  );
}

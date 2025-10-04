import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: 'Kobizo Shop',
  description: 'E-commerce platform with products and blog',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="container mx-auto px-4 py-8">{children}</main>
        <footer className="bg-gray-100 mt-16">
          <div className="container mx-auto px-4 py-6 text-center text-gray-600">
            © 2025 Kobizo. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}

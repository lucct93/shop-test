import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kobizo Shop',
  description: 'E-commerce platform with products and blog',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="bg-gray-900 text-white">
          <nav className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">Kobizo</h1>
              <div className="flex gap-6">
                <a href="/" className="hover:text-gray-300">
                  Home
                </a>
                <a href="/products" className="hover:text-gray-300">
                  Products
                </a>
                <a href="/blog" className="hover:text-gray-300">
                  Blog
                </a>
              </div>
            </div>
          </nav>
        </header>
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

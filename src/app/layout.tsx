import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MessPass — Campus Meal Management',
  description: 'Digital meal pass system for hostel students. Book meals online and get instant QR entry passes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                const origRelease = Element.prototype.releasePointerCapture;
                if (origRelease) {
                  Element.prototype.releasePointerCapture = function(pointerId) {
                    try {
                      if (this.hasPointerCapture && !this.hasPointerCapture(pointerId)) return;
                      return origRelease.call(this, pointerId);
                    } catch (err) {}
                  };
                }
                window.addEventListener('error', function(e) {
                  if (e && e.message && e.message.includes('releasePointerCapture')) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                  }
                }, true);
              }
            `,
          }}
        />
      </head>
      <body>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
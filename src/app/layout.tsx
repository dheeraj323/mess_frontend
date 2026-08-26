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
      </head>
      <body>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
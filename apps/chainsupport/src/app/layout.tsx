import type { Metadata } from 'next';
import '@fontsource-variable/big-shoulders';
import '@fontsource-variable/inter-tight';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';

export const metadata: Metadata = {
  title: 'ChainSupport — verified VANRY migration help',
  description: 'Source-backed VANRY migration status, safety guidance, and human support.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

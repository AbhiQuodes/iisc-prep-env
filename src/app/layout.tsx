/**
 * @file src/app/layout.tsx
 * @description Global application wrapper. Injects PWA metadata, theme contexts, 
 * and the primary structural UI (Navbar & Sidebar).
 */

import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from '@/components/common/ThemeProvider';
import Sidebar from '@/components/common/Sidebar';
import GlobalStateWrapper from '@/components/common/GlobalStateWrapper';

import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'IISc Admin Prep Hub | Focus Module',
  description: 'Offline-capable, adaptive learning environment for the IISc Administrative Assistant Examination.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#0a0f1d',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false, // Prevents accidental zooming on mobile touch targets
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#000000] text-slate-200 antialiased overflow-hidden">
        <ThemeProvider>
          {/* Client-side wrapper moved to its own file */}
          <GlobalStateWrapper>
            <div className="flex h-screen w-full">
              <Sidebar />
              <div className="flex-1 flex flex-col h-full relative overflow-hidden">
<main className="flex-1 overflow-y-auto custom-scrollbar relative z-10 p-4 pb-24 md:p-8 md:pb-8">
  {children}
</main>
              </div>
            </div>
          </GlobalStateWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
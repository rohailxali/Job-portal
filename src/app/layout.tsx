import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { auth } from '@/lib/auth';
import { Navbar } from '@/components/shared/Navbar';
import { Footer } from '@/components/shared/Footer';
import { APP_NAME, APP_DESCRIPTION } from '@/lib/constants';

// Force all pages to render dynamically at request time.
// Prevents Prisma from connecting to DATABASE_URL during Vercel's build step.
export const dynamic = 'force-dynamic';


const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — Verified Hiring for Commercial & Retail Operations`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  keywords: [
    'Jobs in Pakistan',
    'Retail Jobs',
    'Store Supervisor',
    'Cashier Jobs',
    'Inventory Management Jobs',
    'Warehouse Jobs',
    'Local Solutions',
    'Lahore Jobs',
    'Karachi Jobs',
    'Islamabad Jobs',
  ],
  authors: [{ name: 'Local Solutions' }],
  openGraph: {
    title: APP_NAME,
    description: APP_DESCRIPTION,
    siteName: APP_NAME,
    locale: 'en_US',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let session = null;
  try {
    session = await auth();
  } catch (error) {
    // Ignore auth errors during build phase when DB might be unavailable
    console.warn('Auth skipped during build or DB unavailable');
  }

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col bg-background font-sans antialiased text-foreground selection:bg-brand-500/20 selection:text-brand-900">
        <Navbar user={session?.user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

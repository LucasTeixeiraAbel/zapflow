import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://zapflow-sage-eta.vercel.app'),
  title: {
    default: 'ZapFlow — Mensagens no WhatsApp e e-mail para pequenos negócios',
    template: '%s | ZapFlow',
  },
  description:
    'Organize contatos e campanhas para pequenos negócios. Teste o fluxo simulado sem enviar mensagens reais.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    title: 'ZapFlow — Mensagens no WhatsApp e e-mail para pequenos negócios',
    description:
      'Organize seus contatos e campanhas. O modo simulado não envia mensagens reais.',
    siteName: 'ZapFlow',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`dark ${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-[#0B0F14] text-[#E8EDF2] font-sans antialiased selection:bg-[#25D366] selection:text-[#04130A] transition-colors duration-300">
        <ThemeProvider>
          <AuthProvider>
            <DashboardLayout>{children}</DashboardLayout>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

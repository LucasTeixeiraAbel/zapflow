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
  title: {
    default: 'ZapFlow — Mensagens no WhatsApp e e-mail para pequenos negócios',
    template: '%s | ZapFlow',
  },
  description:
    'Importe seus contatos, escreva a mensagem e acompanhe quem recebeu no WhatsApp e e-mail. Teste no modo simulado sem enviar de verdade.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    title: 'ZapFlow — Mensagens no WhatsApp e e-mail para pequenos negócios',
    description:
      'Traga seus clientes de volta com mensagens no WhatsApp e e-mail. Sem planilha solta, sem complicação.',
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

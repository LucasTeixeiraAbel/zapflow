import type { Metadata } from 'next';
import './globals.css';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

export const metadata: Metadata = {
  title: 'ZapFlow — Plataforma Profissional de Campanhas WhatsApp & E-mail',
  description: 'Envio seguro, resiliente e escalável de campanhas no WhatsApp e E-mail com conformidade LGPD.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-purple-500 selection:text-white transition-colors duration-300">
        <ThemeProvider>
          <AuthProvider>
            <DashboardLayout>{children}</DashboardLayout>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

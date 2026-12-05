import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ajustes',
  description: 'Preferências visuais e dados da conta no ZapFlow.',
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description: 'Informações sobre tratamento de dados pessoais e LGPD no ZapFlow.',
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}

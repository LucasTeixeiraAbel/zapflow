import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Termos de Uso',
  description: 'Termos de uso, uso aceitável e informações legais do ZapFlow.',
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Suporte, FAQ e Status',
  description: 'Dúvidas frequentes, contato e status dos serviços do ZapFlow.',
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Canais de Envio',
  description: 'Configure seu canal de WhatsApp e e-mail no ZapFlow.',
};

export default function WhatsappLayout({ children }: { children: React.ReactNode }) {
  return children;
}

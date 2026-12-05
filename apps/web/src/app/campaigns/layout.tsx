import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Campanhas',
  description: 'Crie e acompanhe seus disparos de WhatsApp e e-mail.',
};

export default function CampaignsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

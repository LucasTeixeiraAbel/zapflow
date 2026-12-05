import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contatos',
  description: 'Gerencie sua lista de contatos, importação CSV e descadastros.',
};

export default function ContactsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

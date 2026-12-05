import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Painel',
  description: 'Visão geral de campanhas, entregas e contatos no ZapFlow.',
};

export default function DashboardRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}

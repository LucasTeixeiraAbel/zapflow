import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Entrar ou Criar Conta',
  description: 'Acesse sua conta ZapFlow ou cadastre seu negócio para testar no modo simulado.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}

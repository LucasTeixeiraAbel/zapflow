import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Redefinir Senha',
  description: 'Crie uma nova senha de acesso para sua conta no ZapFlow.',
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}

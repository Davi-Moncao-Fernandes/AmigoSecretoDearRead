import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { createClient } from '@/lib/supabase/server';
import './globals.css';

export const metadata: Metadata = {
  title: 'Amigo Secreto — Clube do Livro',
  description:
    'Organize o Amigo Secreto do seu clube do livro online com sigilo absoluto garantido no banco de dados.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let userEmail: string | null = null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  } catch {
    userEmail = null;
  }

  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen flex-col antialiased">
        <Navbar userEmail={userEmail} />
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-[#e6dfd5] bg-white/70">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#5c554c] sm:px-6">
            <span>
              Utilizamos apenas cookies essenciais de autenticação (sem rastreadores).
            </span>
            <Link
              href="/privacidade"
              className="font-medium text-[#8b3a3a] hover:underline"
            >
              Política de Privacidade (LGPD)
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}

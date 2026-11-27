import type { Metadata } from 'next';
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
      <body className="min-h-screen antialiased">
        <Navbar userEmail={userEmail} />
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">{children}</main>
      </body>
    </html>
  );
}

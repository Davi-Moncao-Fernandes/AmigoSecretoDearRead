import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  let isAuthenticated = false;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    // Continua exibindo a página inicial se variáveis ainda não estiverem configuradas em build
  }

  return (
    <div className="space-y-12 py-6">
      <section className="rounded-3xl border border-[#e6dfd5] bg-white p-8 shadow-sm sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#faf7f2] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#8b3a3a]">
          <BookOpen className="h-3.5 w-3.5" />
          Clube do Livro Online
        </div>
        <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-[#1f1d1a] sm:text-4xl">
          Amigo Secreto com sigilo absoluto — nem o organizador vê os pares.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5c554c]">
          Crie o grupo do seu clube do livro, compartilhe o link de convite e deixe
          cada leitor registrar suas dicas de livros. Quando todos estiverem prontos,
          realize o sorteio sem repetições e com proteção real no banco de dados.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={isAuthenticated ? '/grupos/novo' : '/cadastro'}
            className="rounded-xl bg-[#8b3a3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
          >
            Criar grupo do clube
          </Link>
          {isAuthenticated ? (
            <Link
              href="/grupos"
              className="rounded-xl border border-[#d6ccc0] bg-white px-6 py-3 text-sm font-semibold text-[#1f1d1a] transition hover:bg-[#faf7f2]"
            >
              Ver meus grupos
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-xl border border-[#d6ccc0] bg-white px-6 py-3 text-sm font-semibold text-[#1f1d1a] transition hover:bg-[#faf7f2]"
            >
              Já tenho conta
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

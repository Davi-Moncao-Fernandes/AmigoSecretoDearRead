import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpen, Lock, Shuffle, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      redirect('/grupos');
    }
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
            href="/cadastro"
            className="rounded-xl bg-[#8b3a3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
          >
            Criar grupo do clube
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-[#d6ccc0] bg-white px-6 py-3 text-sm font-semibold text-[#1f1d1a] transition hover:bg-[#faf7f2]"
          >
            Já tenho conta
          </Link>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e6dfd5] bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#faf7f2] text-[#8b3a3a]">
            <Users className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#1f1d1a]">
            Auto-cadastro por link
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5c554c]">
            Compartilhe um único link com o clube. Cada participante cria sua conta e
            deixa dicas de gêneros, livros desejados e obras já lidas.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e6dfd5] bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#faf7f2] text-[#2f5241]">
            <Shuffle className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#1f1d1a]">
            Restrições e zero repetições
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5c554c]">
            Defina pares que não podem se tirar (mútuos ou unilaterais). O sorteio roda
            no servidor em transação atômica, sem ninguém tirar a si mesmo.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e6dfd5] bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#faf7f2] text-[#8b3a3a]">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#1f1d1a]">
            Sigilo em nível de banco
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5c554c]">
            Row Level Security (RLS) garante que cada conta leia exclusivamente quem
            tirou — permitindo que o organizador também participe sem spoilers.
          </p>
        </div>
      </section>
    </div>
  );
}

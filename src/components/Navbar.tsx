'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, LogOut, Plus, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface NavbarProps {
  userEmail: string | null;
}

export function Navbar({ userEmail }: NavbarProps) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <header className="border-b border-[#e6dfd5] bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#1f1d1a]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#8b3a3a] text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <span>Amigo Secreto</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {userEmail ? (
            <>
              <Link
                href="/grupos"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#5c554c] transition hover:bg-[#faf7f2] hover:text-[#1f1d1a]"
              >
                Meus Grupos
              </Link>
              <Link
                href="/conta"
                title="Minha Conta e Privacidade (LGPD)"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[#5c554c] transition hover:bg-[#faf7f2] hover:text-[#1f1d1a]"
              >
                <User className="h-4 w-4" />
                <span className="hidden md:inline">Conta</span>
              </Link>
              <Link
                href="/grupos/novo"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8b3a3a] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#702d2d]"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Criar Grupo</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title={`Sair (${userEmail})`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6dfd5] px-3 py-2 text-sm font-medium text-[#5c554c] transition hover:bg-[#faf7f2] hover:text-[#1f1d1a]"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#5c554c] transition hover:bg-[#faf7f2] hover:text-[#1f1d1a]"
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="rounded-lg bg-[#8b3a3a] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#702d2d]"
              >
                Criar Conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Calendar, CheckCircle2, Clock, Plus, Sparkles } from 'lucide-react';
import { formatDateTimeBR } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { Group } from '@/types/database';

export default async function GruposPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/grupos');
  }

  const { data: groups } = await supabase
    .from('groups')
    .select('*')
    .order('created_at', { ascending: false });

  const list = (groups ?? []) as Group[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1f1d1a]">Meus Grupos</h1>
          <p className="mt-1 text-sm text-[#5c554c]">
            Grupos de Amigo Secreto que você organiza ou dos quais participa.
          </p>
        </div>
        <Link
          href="/grupos/novo"
          className="inline-flex items-center gap-2 rounded-xl bg-[#8b3a3a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
        >
          <Plus className="h-4 w-4" />
          Criar Novo Grupo
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d6ccc0] bg-white p-10 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#8b3a3a]/70" />
          <h2 className="mt-4 text-lg font-semibold text-[#1f1d1a]">
            Você ainda não participa de nenhum grupo
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5c554c]">
            Crie um novo grupo para o seu clube do livro ou acesse o link de convite
            enviado pelo organizador.
          </p>
          <Link
            href="/grupos/novo"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#8b3a3a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
          >
            <Plus className="h-4 w-4" />
            Criar meu primeiro grupo
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((group) => {
            const isOrganizer = group.organizer_id === user.id;
            const isDrawn = Boolean(group.drawn_at);

            return (
              <Link
                key={group.id}
                href={`/grupos/${group.id}`}
                className="group rounded-2xl border border-[#e6dfd5] bg-white p-5 transition hover:border-[#8b3a3a]/40 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-[#1f1d1a] group-hover:text-[#8b3a3a]">
                    {group.name}
                  </h2>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                      isDrawn
                        ? 'bg-[#2f5241]/10 text-[#2f5241]'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {isDrawn ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Sorteado
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        Inscrições abertas
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5c554c]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Revelação: {formatDateTimeBR(group.reveal_date, group.reveal_time)}
                  </span>
                  {group.suggested_value && (
                    <span>Valor: {group.suggested_value}</span>
                  )}
                  {isOrganizer && (
                    <span className="rounded bg-[#faf7f2] px-2 py-0.5 font-medium text-[#8b3a3a]">
                      Organizador
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

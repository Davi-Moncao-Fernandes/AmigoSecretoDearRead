import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BookOpen, Calendar, Lock, ScrollText, Tag } from 'lucide-react';
import { JoinGroupForm } from '@/components/JoinGroupForm';
import { formatDateTimeBR } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { GroupInviteInfo } from '@/types/database';

export default async function EntrarGrupoPage({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const supabase = await createClient();

  const { data: rows } = await supabase.rpc('get_group_invite_info', {
    p_code: codigo,
  });

  const invite = Array.isArray(rows) ? (rows[0] as GroupInviteInfo | undefined) : undefined;

  if (!invite) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[#e6dfd5] bg-white p-8 text-center shadow-sm">
        <BookOpen className="mx-auto h-10 w-10 text-[#8b3a3a]/70" />
        <h1 className="mt-4 text-xl font-bold text-[#1f1d1a]">
          Convite não encontrado
        </h1>
        <p className="mt-2 text-sm text-[#5c554c]">
          Verifique se o link de convite está completo ou peça um novo link ao
          organizador do clube do livro.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-[#8b3a3a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
        >
          Voltar ao início
        </Link>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: existingParticipant } = await supabase
      .from('participants')
      .select('id')
      .eq('group_id', invite.id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingParticipant) {
      redirect(`/grupos/${invite.id}`);
    }
  }

  if (invite.is_drawn) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[#e6dfd5] bg-white p-8 text-center shadow-sm">
        <Lock className="mx-auto h-10 w-10 text-[#8b3a3a]" />
        <h1 className="mt-4 text-xl font-bold text-[#1f1d1a]">
          Inscrições encerradas
        </h1>
        <p className="mt-2 text-sm text-[#5c554c]">
          O sorteio do grupo <strong>{invite.name}</strong> já foi realizado e não
          aceita novos participantes.
        </p>
        <Link
          href={user ? `/grupos/${invite.id}` : `/login?next=${encodeURIComponent(`/grupos/${invite.id}`)}`}
          className="mt-6 inline-block rounded-xl bg-[#8b3a3a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
        >
          Já participo — ver meu Amigo Secreto
        </Link>
      </div>
    );
  }

  const defaultDisplayName =
    typeof user?.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name
      : '';

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-[#e6dfd5] bg-white p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf7f2] px-3 py-1 text-xs font-semibold text-[#8b3a3a]">
          Convite para Amigo Secreto
        </span>
        <h1 className="mt-3 text-2xl font-bold text-[#1f1d1a]">{invite.name}</h1>

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#5c554c]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#8b3a3a]" />
            Revelação: <strong>{formatDateTimeBR(invite.reveal_date, invite.reveal_time)}</strong>
          </span>
          {invite.suggested_value && (
            <span className="inline-flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-[#8b3a3a]" />
              Valor sugerido: <strong>{invite.suggested_value}</strong>
            </span>
          )}
        </div>

        {invite.rules && (
          <div className="mt-4 rounded-xl bg-[#faf7f2] p-4 text-sm text-[#5c554c]">
            <div className="flex items-center gap-1.5 font-semibold text-[#1f1d1a]">
              <ScrollText className="h-4 w-4 text-[#8b3a3a]" />
              Regras do grupo
            </div>
            <p className="mt-1.5 whitespace-pre-line">{invite.rules}</p>
          </div>
        )}
      </div>

      <JoinGroupForm
        groupId={invite.id}
        isAuthenticated={Boolean(user)}
        defaultDisplayName={defaultDisplayName}
      />
    </div>
  );
}

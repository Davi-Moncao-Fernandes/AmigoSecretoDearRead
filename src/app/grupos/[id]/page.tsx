import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  ScrollText,
  Tag,
} from 'lucide-react';
import { CopyInviteLink } from '@/components/CopyInviteLink';
import { DeleteGroupButton } from '@/components/DeleteGroupButton';
import { DrawButton } from '@/components/DrawButton';
import { MyHintsCard } from '@/components/MyHintsCard';
import { ParticipantsList } from '@/components/ParticipantsList';
import { RestrictionsPanel } from '@/components/RestrictionsPanel';
import { RevealMatchCard } from '@/components/RevealMatchCard';
import { formatDateTimeBR } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { Group, Participant, Restriction } from '@/types/database';

export default async function GrupoDetalhesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/grupos/${id}`)}`);
  }

  const { data: groupData } = await supabase
    .from('groups')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  const group = groupData as Group | null;

  if (!group) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[#e6dfd5] bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-[#1f1d1a]">Grupo não encontrado</h1>
        <p className="mt-2 text-sm text-[#5c554c]">
          Este grupo não existe ou você não tem permissão para acessá-lo.
        </p>
        <Link
          href="/grupos"
          className="mt-6 inline-block rounded-xl bg-[#8b3a3a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
        >
          Voltar para Meus Grupos
        </Link>
      </div>
    );
  }

  const isOrganizer = group.organizer_id === user.id;
  const isDrawn = Boolean(group.drawn_at);

  const [{ data: participantsData }, restrictionsResult] = await Promise.all([
    supabase
      .from('participants')
      .select('*')
      .eq('group_id', group.id)
      .order('created_at', { ascending: true }),
    isOrganizer
      ? supabase
          .from('restrictions')
          .select('*')
          .eq('group_id', group.id)
          .order('created_at', { ascending: true })
      : Promise.resolve({ data: [] as Restriction[] }),
  ]);

  const participants = (participantsData ?? []) as Participant[];
  const restrictions = (restrictionsResult.data ?? []) as Restriction[];
  const myParticipant = participants.find((p) => p.user_id === user.id) ?? null;

  return (
    <div className="space-y-6">
      <Link
        href="/grupos"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5c554c] hover:text-[#1f1d1a]"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Meus Grupos
      </Link>

      <section className="rounded-2xl border border-[#e6dfd5] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#1f1d1a]">{group.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#5c554c]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#8b3a3a]" />
                Revelação: <strong>{formatDateTimeBR(group.reveal_date, group.reveal_time)}</strong>
              </span>
              {group.suggested_value && (
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-[#8b3a3a]" />
                  Valor sugerido: <strong>{group.suggested_value}</strong>
                </span>
              )}
              {isOrganizer && (
                <span className="rounded-full bg-[#faf7f2] px-2.5 py-0.5 text-xs font-semibold text-[#8b3a3a]">
                  Você é o organizador
                </span>
              )}
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isDrawn
                ? 'bg-[#2f5241]/10 text-[#2f5241]'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            {isDrawn ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Sorteio realizado
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5" />
                Inscrições abertas
              </>
            )}
          </span>
        </div>

        {group.rules && (
          <div className="mt-4 rounded-xl bg-[#faf7f2] p-4 text-sm text-[#5c554c]">
            <div className="flex items-center gap-1.5 font-semibold text-[#1f1d1a]">
              <ScrollText className="h-4 w-4 text-[#8b3a3a]" />
              Regras
            </div>
            <p className="mt-1.5 whitespace-pre-line">{group.rules}</p>
          </div>
        )}
      </section>

      {isDrawn && myParticipant && <RevealMatchCard groupId={group.id} />}

      {isDrawn && !myParticipant && isOrganizer && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#2f5241]/25 bg-white p-5 shadow-sm">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#2f5241]" />
          <div className="text-sm text-[#5c554c]">
            <p className="font-semibold text-[#1f1d1a]">
              Sorteio concluído com sigilo absoluto
            </p>
            <p className="mt-1">
              Como você optou por apenas organizar este grupo, não participa do sorteio
              e não tem acesso aos pares gerados. Cada participante já pode entrar na
              página do grupo para revelar quem tirou.
            </p>
          </div>
        </div>
      )}

      {!isDrawn && isOrganizer && <CopyInviteLink code={group.code} />}

      {!isDrawn && isOrganizer && (
        <DrawButton groupId={group.id} participantCount={participants.length} />
      )}

      {myParticipant && (
        <MyHintsCard participant={myParticipant} isDrawn={isDrawn} />
      )}

      <ParticipantsList
        participants={participants}
        currentUserId={user.id}
        isOrganizer={isOrganizer}
        isDrawn={isDrawn}
      />

      {isOrganizer && (
        <RestrictionsPanel
          groupId={group.id}
          participants={participants}
          restrictions={restrictions}
          isDrawn={isDrawn}
        />
      )}

      {isOrganizer && (
        <DeleteGroupButton groupId={group.id} groupName={group.name} />
      )}
    </div>
  );
}

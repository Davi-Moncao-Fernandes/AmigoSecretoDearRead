'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Participant } from '@/types/database';

interface ParticipantsListProps {
  participants: Participant[];
  currentUserId: string;
  isOrganizer: boolean;
  isDrawn: boolean;
}

export function ParticipantsList({
  participants,
  currentUserId,
  isOrganizer,
  isDrawn,
}: ParticipantsListProps) {
  const router = useRouter();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRemove(participant: Participant) {
    const confirmed = window.confirm(
      `Remover ${participant.display_name} deste grupo?`,
    );
    if (!confirmed) return;

    setError(null);
    setRemovingId(participant.id);

    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from('participants')
        .delete()
        .eq('id', participant.id);

      if (deleteError) {
        setError('Não foi possível remover o participante.');
        setRemovingId(null);
        return;
      }

      setRemovingId(null);
      router.refresh();
    } catch {
      setError('Erro inesperado ao remover o participante.');
      setRemovingId(null);
    }
  }

  return (
    <div className="rounded-2xl border border-[#e6dfd5] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-base font-semibold text-[#1f1d1a]">
          <Users className="h-5 w-5 text-[#8b3a3a]" />
          Participantes ({participants.length})
        </div>
        {!isDrawn && participants.length < 3 && (
          <span className="text-xs font-medium text-amber-800">
            Mínimo de 3 para sortear
          </span>
        )}
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      )}

      {participants.length === 0 ? (
        <p className="mt-3 text-sm text-[#5c554c]">
          Nenhum participante inscrito ainda. Compartilhe o link de convite!
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[#efe9e0]">
          {participants.map((p) => {
            const isMe = p.user_id === currentUserId;
            return (
              <li
                key={p.id}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#faf7f2] text-xs font-bold text-[#8b3a3a]">
                    {p.display_name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="font-medium text-[#1f1d1a]">{p.display_name}</span>
                  {isMe && (
                    <span className="rounded-full bg-[#2f5241]/10 px-2 py-0.5 text-xs font-medium text-[#2f5241]">
                      Você
                    </span>
                  )}
                </div>

                {isOrganizer && !isDrawn && !isMe && (
                  <button
                    type="button"
                    disabled={removingId === p.id}
                    onClick={() => handleRemove(p)}
                    title={`Remover ${p.display_name}`}
                    className="rounded-lg p-1.5 text-[#5c554c] transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

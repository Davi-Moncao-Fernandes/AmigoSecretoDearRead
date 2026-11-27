'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeftRight, Ban, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Participant, Restriction } from '@/types/database';

interface RestrictionsPanelProps {
  groupId: string;
  participants: Participant[];
  restrictions: Restriction[];
  isDrawn: boolean;
}

export function RestrictionsPanel({
  groupId,
  participants,
  restrictions,
  isDrawn,
}: RestrictionsPanelProps) {
  const router = useRouter();
  const [giverId, setGiverId] = useState('');
  const [receiverId, setReceiverId] = useState('');
  const [isMutual, setIsMutual] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameById = new Map(participants.map((p) => [p.id, p.display_name]));

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!giverId || !receiverId) {
      setError('Selecione os dois participantes.');
      return;
    }
    if (giverId === receiverId) {
      setError('Selecione dois participantes diferentes.');
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const rows = isMutual
        ? [
            { group_id: groupId, giver_id: giverId, blocked_receiver_id: receiverId },
            { group_id: groupId, giver_id: receiverId, blocked_receiver_id: giverId },
          ]
        : [{ group_id: groupId, giver_id: giverId, blocked_receiver_id: receiverId }];

      const { error: upsertError } = await supabase.from('restrictions').upsert(rows, {
        onConflict: 'group_id,giver_id,blocked_receiver_id',
        ignoreDuplicates: true,
      });

      if (upsertError) {
        setError('Não foi possível salvar a restrição. Tente novamente.');
        setSaving(false);
        return;
      }

      setGiverId('');
      setReceiverId('');
      setSaving(false);
      router.refresh();
    } catch {
      setError('Erro inesperado ao adicionar restrição.');
      setSaving(false);
    }
  }

  async function handleDelete(restrictionId: string) {
    setError(null);
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from('restrictions')
      .delete()
      .eq('id', restrictionId);

    if (deleteError) {
      setError('Não foi possível remover a restrição.');
      return;
    }
    router.refresh();
  }

  return (
    <div className="rounded-2xl border border-[#e6dfd5] bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-base font-semibold text-[#1f1d1a]">
        <Ban className="h-5 w-5 text-[#8b3a3a]" />
        Restrições do Sorteio
      </div>
      <p className="mt-1 text-xs text-[#5c554c]">
        Defina quem não pode tirar quem (ex.: casais ou pessoas que já se tiraram na
        última edição). Apenas você, como organizador, vê esta lista.
      </p>

      {!isDrawn && participants.length >= 2 && (
        <form onSubmit={handleAdd} className="mt-4 space-y-3 rounded-xl bg-[#faf7f2] p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="restriction-a"
                className="block text-xs font-medium text-[#1f1d1a]"
              >
                Participante A
              </label>
              <select
                id="restriction-a"
                value={giverId}
                onChange={(e) => setGiverId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6ccc0] bg-white px-3 py-2 text-sm"
              >
                <option value="">Selecione...</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.display_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="restriction-b"
                className="block text-xs font-medium text-[#1f1d1a]"
              >
                Não pode tirar (Participante B)
              </label>
              <select
                id="restriction-b"
                value={receiverId}
                onChange={(e) => setReceiverId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6ccc0] bg-white px-3 py-2 text-sm"
              >
                <option value="">Selecione...</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.display_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs font-medium text-[#1f1d1a]">
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="radio"
                  name="restrictionType"
                  checked={isMutual}
                  onChange={() => setIsMutual(true)}
                  className="accent-[#8b3a3a]"
                />
                <ArrowLeftRight className="h-3.5 w-3.5 text-[#8b3a3a]" />
                Mútua (A ↔ B)
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="radio"
                  name="restrictionType"
                  checked={!isMutual}
                  onChange={() => setIsMutual(false)}
                  className="accent-[#8b3a3a]"
                />
                <ArrowRight className="h-3.5 w-3.5 text-[#8b3a3a]" />
                Unilateral (A → B)
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#1f1d1a] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3a352f] disabled:opacity-60"
            >
              {saving ? 'Adicionando...' : 'Adicionar restrição'}
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      )}

      {restrictions.length === 0 ? (
        <p className="mt-4 text-sm text-[#5c554c]">
          Nenhuma restrição cadastrada.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[#efe9e0]">
          {restrictions.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between gap-3 py-2 text-sm"
            >
              <span className="text-[#1f1d1a]">
                <strong>{nameById.get(r.giver_id) ?? 'Participante'}</strong> não pode
                tirar{' '}
                <strong>{nameById.get(r.blocked_receiver_id) ?? 'Participante'}</strong>
              </span>
              {!isDrawn && (
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  title="Remover restrição"
                  className="rounded-lg p-1.5 text-[#5c554c] transition hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

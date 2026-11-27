'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { BookHeart, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Participant } from '@/types/database';

interface MyHintsCardProps {
  participant: Participant;
  isDrawn: boolean;
}

export function MyHintsCard({ participant, isDrawn }: MyHintsCardProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(participant.display_name);
  const [giftHints, setGiftHints] = useState(participant.gift_hints);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (!displayName.trim()) {
      setError('Informe seu nome de exibição.');
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data: updated, error: updateError } = await supabase
        .from('participants')
        .update({
          display_name: displayName.trim(),
          gift_hints: giftHints.trim(),
        })
        .eq('id', participant.id)
        .select('id')
        .maybeSingle();

      if (updateError) {
        if (updateError.code === '42501') {
          setError(
            'Não é possível editar suas dicas porque o sorteio já foi realizado.',
          );
          router.refresh();
        } else {
          setError('Não foi possível salvar suas alterações. Tente novamente.');
        }
        setSaving(false);
        return;
      }

      if (!updated) {
        setError(
          'Não é possível editar suas dicas porque o sorteio já foi realizado.',
        );
        setSaving(false);
        router.refresh();
        return;
      }

      setSaved(true);
      setSaving(false);
      router.refresh();
    } catch {
      setError('Erro inesperado ao salvar. Tente novamente.');
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#e6dfd5] bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-base font-semibold text-[#1f1d1a]">
        <BookHeart className="h-5 w-5 text-[#8b3a3a]" />
        Minhas Dicas de Presente
      </div>

      {isDrawn ? (
        <div className="mt-3 space-y-2 text-sm text-[#5c554c]">
          <p className="text-xs text-[#5c554c]">
            O sorteio já foi realizado — as dicas ficam bloqueadas para consulta de quem
            tirou você.
          </p>
          <div className="rounded-xl bg-[#faf7f2] p-4">
            <p className="font-semibold text-[#1f1d1a]">{participant.display_name}</p>
            <p className="mt-1 whitespace-pre-line">
              {participant.gift_hints || 'Nenhuma dica cadastrada.'}
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="my-display-name"
              className="block text-sm font-medium text-[#1f1d1a]"
            >
              Seu nome no grupo
            </label>
            <input
              id="my-display-name"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
            />
          </div>

          <div>
            <label
              htmlFor="my-gift-hints"
              className="block text-sm font-medium text-[#1f1d1a]"
            >
              Dicas de livros / presente
            </label>
            <textarea
              id="my-gift-hints"
              rows={4}
              value={giftHints}
              onChange={(e) => setGiftHints(e.target.value)}
              placeholder="Gêneros favoritos, livros da sua lista de desejos, livros que você já tem..."
              className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </div>
          )}

          {saved && (
            <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2f5241]">
              <Check className="h-4 w-4" />
              Dicas atualizadas com sucesso!
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#8b3a3a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#702d2d] disabled:opacity-60"
            >
              {saving ? 'Salvando...' : 'Salvar dicas'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

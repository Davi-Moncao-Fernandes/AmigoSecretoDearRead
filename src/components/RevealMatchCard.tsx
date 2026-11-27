'use client';

import { useState } from 'react';
import { Eye, EyeOff, Gift, ShieldAlert } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface RevealMatchCardProps {
  groupId: string;
}

interface RevealedReceiver {
  display_name: string;
  gift_hints: string;
}

export function RevealMatchCard({ groupId }: RevealMatchCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [revealed, setRevealed] = useState<RevealedReceiver | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmReveal() {
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();

      // Consulta protegida por RLS: retorna EXCLUSIVAMENTE o par onde auth.uid() = giver_user_id
      const { data: match, error: matchError } = await supabase
        .from('matches')
        .select('receiver_id')
        .eq('group_id', groupId)
        .maybeSingle();

      if (matchError || !match) {
        setError('Não foi possível carregar o seu Amigo Secreto. Tente novamente.');
        setConfirmOpen(false);
        setLoading(false);
        return;
      }

      const { data: receiver, error: receiverError } = await supabase
        .from('participants')
        .select('display_name, gift_hints')
        .eq('id', match.receiver_id)
        .single();

      if (receiverError || !receiver) {
        setError('Não foi possível carregar as dicas do participante sorteado.');
        setConfirmOpen(false);
        setLoading(false);
        return;
      }

      setRevealed(receiver);
      setConfirmOpen(false);
      setLoading(false);
    } catch {
      setError('Erro inesperado ao revelar seu Amigo Secreto.');
      setConfirmOpen(false);
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border-2 border-[#8b3a3a]/30 bg-white p-6 shadow-sm">
      {!revealed ? (
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#faf7f2] text-[#8b3a3a]">
            <Gift className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-[#1f1d1a]">
            O sorteio foi realizado!
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5c554c]">
            Clique abaixo quando estiver em um local reservado para descobrir quem você
            tirou e ver as dicas de livros dessa pessoa.
          </p>

          {error && (
            <div className="mx-auto mt-4 max-w-md rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8b3a3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
          >
            <Eye className="h-4 w-4" />
            Revelar meu Amigo Secreto
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f5241]/10 px-3 py-1 text-xs font-semibold text-[#2f5241]">
              <Gift className="h-3.5 w-3.5" />
              Seu Amigo Secreto é
            </span>
            <button
              type="button"
              onClick={() => setRevealed(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6ccc0] px-3 py-1.5 text-xs font-medium text-[#5c554c] transition hover:bg-[#faf7f2] hover:text-[#1f1d1a]"
            >
              <EyeOff className="h-3.5 w-3.5" />
              Ocultar novamente
            </button>
          </div>

          <p className="text-3xl font-bold tracking-tight text-[#8b3a3a]">
            {revealed.display_name}
          </p>

          <div className="rounded-xl bg-[#faf7f2] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5c554c]">
              Dicas de presente / livros
            </p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#1f1d1a]">
              {revealed.gift_hints || 'Este participante não cadastrou dicas de presente.'}
            </p>
          </div>
        </div>
      )}

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#1f1d1a]">
              Ninguém está olhando?
            </h3>
            <p className="mt-2 text-sm text-[#5c554c]">
              Confirme que sua tela está privada antes de revelar o nome do seu Amigo
              Secreto.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-[#d6ccc0] px-4 py-2 text-sm font-medium text-[#1f1d1a] hover:bg-[#faf7f2]"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmReveal}
                className="rounded-lg bg-[#8b3a3a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#702d2d] disabled:opacity-60"
              >
                {loading ? 'Revelando...' : 'Sim, revelar agora'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

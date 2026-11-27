'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Shuffle } from 'lucide-react';

interface DrawButtonProps {
  groupId: string;
  participantCount: number;
}

export function DrawButton({ groupId, participantCount }: DrawButtonProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canDraw = participantCount >= 3;

  async function handleConfirmDraw() {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/groups/${groupId}/draw`, {
        method: 'POST',
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(
          data.error ??
            'Não foi possível realizar o sorteio. Nenhum dado foi alterado.',
        );
        setConfirmOpen(false);
        setLoading(false);
        return;
      }

      setConfirmOpen(false);
      router.refresh();
    } catch {
      setError('Erro de conexão ao realizar o sorteio. Tente novamente.');
      setConfirmOpen(false);
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#8b3a3a]/25 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#1f1d1a]">
            Pronto para sortear?
          </h2>
          <p className="mt-1 text-xs text-[#5c554c]">
            {canDraw
              ? 'O sorteio roda no servidor com sigilo absoluto. Após sortear, novos cadastros e edições de dicas serão bloqueados.'
              : `Aguardando mais participantes (${participantCount}/3 mínimo).`}
          </p>
        </div>

        <button
          type="button"
          disabled={!canDraw || loading}
          onClick={() => setConfirmOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2f5241] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244032] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Shuffle className="h-4 w-4" />
          Realizar Sorteio
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#1f1d1a]">
              Confirmar realização do sorteio?
            </h3>
            <p className="mt-2 text-sm text-[#5c554c]">
              Todos os <strong>{participantCount} participantes</strong> serão sorteados
              agora. Esta ação não pode ser desfeita, novos cadastros serão encerrados e
              nem você verá os pares dos outros participantes.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-[#d6ccc0] px-4 py-2 text-sm font-medium text-[#1f1d1a] hover:bg-[#faf7f2]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmDraw}
                className="rounded-lg bg-[#2f5241] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244032] disabled:opacity-60"
              >
                {loading ? 'Sorteando...' : 'Sim, realizar sorteio'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

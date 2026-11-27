'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function DeleteAccountButton() {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmDelete() {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/account', {
        method: 'DELETE',
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error ?? 'Não foi possível excluir sua conta.');
        setLoading(false);
        return;
      }

      const supabase = createClient();
      await supabase.auth.signOut();

      router.push('/');
      router.refresh();
    } catch {
      setError('Erro de conexão ao excluir sua conta. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setConfirmOpen(true);
        }}
        className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
      >
        <Trash2 className="h-4 w-4" />
        Excluir minha conta e meus dados
      </button>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#1f1d1a]">
              Excluir conta permanentemente?
            </h3>
            <p className="mt-2 text-sm text-[#5c554c]">
              Seu e-mail, dicas de presente, participações e grupos criados por você serão
              removidos definitivamente do banco de dados, conforme a LGPD. Esta ação não
              pode ser desfeita.
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-center gap-3">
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
                onClick={handleConfirmDelete}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
              >
                {loading ? 'Excluindo...' : 'Sim, excluir tudo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface CreateGroupFormProps {
  defaultDisplayName: string;
}

export function CreateGroupForm({ defaultDisplayName }: CreateGroupFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [revealDate, setRevealDate] = useState('');
  const [revealTime, setRevealTime] = useState('');
  const [suggestedValue, setSuggestedValue] = useState('');
  const [rules, setRules] = useState('');
  const [organizerParticipates, setOrganizerParticipates] = useState(true);
  const [displayName, setDisplayName] = useState(defaultDisplayName);
  const [giftHints, setGiftHints] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          revealDate,
          revealTime,
          suggestedValue,
          rules,
          organizerParticipates,
          displayName,
          giftHints,
        }),
      });

      const data = (await response.json()) as { id?: string; error?: string };

      if (!response.ok || !data.id) {
        setError(data.error ?? 'Não foi possível criar o grupo.');
        setLoading(false);
        return;
      }

      router.push(`/grupos/${data.id}`);
      router.refresh();
    } catch {
      setError('Erro de conexão ao criar o grupo. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[#e6dfd5] bg-white p-6 shadow-sm sm:p-8"
    >
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-[#1f1d1a]">
          Nome do grupo *
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Amigo Secreto — Clube do Livro 2026"
          className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="revealDate"
            className="block text-sm font-medium text-[#1f1d1a]"
          >
            Data da revelação *
          </label>
          <input
            id="revealDate"
            type="date"
            required
            min="2024-01-01"
            max="2099-12-31"
            value={revealDate}
            onChange={(e) => setRevealDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
          />
        </div>

        <div>
          <label
            htmlFor="revealTime"
            className="block text-sm font-medium text-[#1f1d1a]"
          >
            Horário da revelação *
          </label>
          <input
            id="revealTime"
            type="time"
            required
            value={revealTime}
            onChange={(e) => setRevealTime(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="suggestedValue"
          className="block text-sm font-medium text-[#1f1d1a]"
        >
          Valor sugerido <span className="font-normal text-[#5c554c]">(opcional)</span>
        </label>
        <input
          id="suggestedValue"
          type="text"
          value={suggestedValue}
          onChange={(e) => setSuggestedValue(e.target.value)}
          placeholder="Ex.: R$ 50 a R$ 80 ou Livre"
          className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
        />
      </div>

      <div>
        <label htmlFor="rules" className="block text-sm font-medium text-[#1f1d1a]">
          Regras do grupo <span className="font-normal text-[#5c554c]">(opcional)</span>
        </label>
        <textarea
          id="rules"
          rows={3}
          value={rules}
          onChange={(e) => setRules(e.target.value)}
          placeholder="Ex.: Enviar livro físico ou e-book, incluir dedicatória, revelar na chamada de vídeo..."
          className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
        />
      </div>

      <div className="rounded-xl border border-[#e6dfd5] bg-[#faf7f2] p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={organizerParticipates}
            onChange={(e) => setOrganizerParticipates(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#d6ccc0] accent-[#8b3a3a]"
          />
          <div>
            <span className="block text-sm font-semibold text-[#1f1d1a]">
              Também vou participar do sorteio
            </span>
            <span className="block text-xs text-[#5c554c]">
              Graças ao sigilo no banco de dados, você pode organizar e participar sem
              ver quem tirou quem.
            </span>
          </div>
        </label>

        {organizerParticipates && (
          <div className="mt-4 space-y-4 border-t border-[#e6dfd5] pt-4">
            <div>
              <label
                htmlFor="displayName"
                className="block text-sm font-medium text-[#1f1d1a]"
              >
                Seu nome no grupo *
              </label>
              <input
                id="displayName"
                type="text"
                required={organizerParticipates}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ex.: Ana Paula"
                className="mt-1 w-full rounded-lg border border-[#d6ccc0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
              />
            </div>

            <div>
              <label
                htmlFor="giftHints"
                className="block text-sm font-medium text-[#1f1d1a]"
              >
                Suas dicas de presente / livros
              </label>
              <textarea
                id="giftHints"
                rows={3}
                value={giftHints}
                onChange={(e) => setGiftHints(e.target.value)}
                placeholder="Ex.: Amo suspense psicológico e ficção científica. Wishlist: Projeto Hail Mary, A Paciente Silenciosa. Já li Duna."
                className="mt-1 w-full rounded-lg border border-[#d6ccc0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#8b3a3a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#702d2d] disabled:opacity-60"
      >
        {loading ? 'Criando grupo...' : 'Criar grupo e gerar link de convite'}
      </button>
    </form>
  );
}

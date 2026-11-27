'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Clock } from 'lucide-react';

interface CreateGroupFormProps {
  defaultDisplayName: string;
}

function formatDateMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function formatTimeMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

function validateDateBR(masked: string): { iso: string | null; error: string | null } {
  if (masked.length < 10) {
    return { iso: null, error: 'Informe a data completa no formato DD/MM/AAAA.' };
  }
  const [ddStr, mmStr, yyyyStr] = masked.split('/');
  const day = Number(ddStr);
  const month = Number(mmStr);
  const year = Number(yyyyStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { iso: null, error: 'Data inválida. Verifique o dia e o mês.' };
  }

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return { iso: null, error: 'Essa data não existe no calendário.' };
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const maxYear = now.getFullYear() + 5;

  if (parsed < todayStart) {
    return { iso: null, error: 'A data da revelação não pode estar no passado.' };
  }

  if (year > maxYear) {
    return { iso: null, error: `Escolha uma data até o ano de ${maxYear}.` };
  }

  return { iso: `${yyyyStr}-${mmStr}-${ddStr}`, error: null };
}

function validateTimeBR(masked: string): string | null {
  if (masked.length < 5) {
    return 'Informe o horário completo no formato HH:MM.';
  }
  const [hhStr, mmStr] = masked.split(':');
  const hour = Number(hhStr);
  const minute = Number(mmStr);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return 'Horário inválido. Use um valor entre 00:00 e 23:59.';
  }
  return null;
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

  const inlineDateError =
    revealDate.length === 10 ? validateDateBR(revealDate).error : null;
  const inlineTimeError =
    revealTime.length === 5 ? validateTimeBR(revealTime) : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const dateCheck = validateDateBR(revealDate);
    if (dateCheck.error || !dateCheck.iso) {
      setError(dateCheck.error ?? 'Informe uma data de revelação válida.');
      return;
    }

    const timeError = validateTimeBR(revealTime);
    if (timeError) {
      setError(timeError);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          revealDate: dateCheck.iso,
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
          <div className="relative mt-1">
            <input
              id="revealDate"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              required
              maxLength={10}
              placeholder="DD/MM/AAAA"
              value={revealDate}
              onChange={(e) => setRevealDate(formatDateMask(e.target.value))}
              className={`w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-10 text-sm outline-none focus:ring-2 ${
                inlineDateError
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-[#d6ccc0] focus:border-[#8b3a3a] focus:ring-[#8b3a3a]/20'
              }`}
            />
            <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5c554c]" />
          </div>
          {inlineDateError && (
            <p className="mt-1 text-xs text-red-700">{inlineDateError}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="revealTime"
            className="block text-sm font-medium text-[#1f1d1a]"
          >
            Horário da revelação *
          </label>
          <div className="relative mt-1">
            <input
              id="revealTime"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              required
              maxLength={5}
              placeholder="HH:MM"
              value={revealTime}
              onChange={(e) => setRevealTime(formatTimeMask(e.target.value))}
              className={`w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-10 text-sm outline-none focus:ring-2 ${
                inlineTimeError
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-[#d6ccc0] focus:border-[#8b3a3a] focus:ring-[#8b3a3a]/20'
              }`}
            />
            <Clock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5c554c]" />
          </div>
          {inlineTimeError && (
            <p className="mt-1 text-xs text-red-700">{inlineTimeError}</p>
          )}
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

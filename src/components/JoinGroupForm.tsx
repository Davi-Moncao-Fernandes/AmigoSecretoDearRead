'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/format';

interface JoinGroupFormProps {
  groupId: string;
  isAuthenticated: boolean;
  defaultDisplayName: string;
}

export function JoinGroupForm({
  groupId,
  isAuthenticated,
  defaultDisplayName,
}: JoinGroupFormProps) {
  const router = useRouter();
  const [authTab, setAuthTab] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(defaultDisplayName);
  const [giftHints, setGiftHints] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      let userId: string | null = null;

      if (!isAuthenticated) {
        if (authTab === 'signup') {
          if (!displayName.trim()) {
            setError('Informe seu nome.');
            setLoading(false);
            return;
          }
          if (!acceptedPrivacy) {
            setError('Você precisa aceitar a Política de Privacidade (LGPD) para criar sua conta.');
            setLoading(false);
            return;
          }
          const { data, error: signUpError } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: { display_name: displayName.trim() },
            },
          });
          if (signUpError) {
            setError(translateAuthError(signUpError.message));
            setLoading(false);
            return;
          }
          userId = data.user?.id ?? null;
        } else {
          const { data, error: signInError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (signInError) {
            setError(translateAuthError(signInError.message));
            setLoading(false);
            return;
          }
          userId = data.user?.id ?? null;
        }
      } else {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        userId = user?.id ?? null;
      }

      if (!userId) {
        setError(
          'Não foi possível autenticar sua conta. Verifique se a confirmação de e-mail está desativada no Supabase.',
        );
        setLoading(false);
        return;
      }

      // Verifica se já está inscrito neste grupo (evita duplicidade)
      const { data: existing } = await supabase
        .from('participants')
        .select('id')
        .eq('group_id', groupId)
        .eq('user_id', userId)
        .maybeSingle();

      if (existing) {
        router.push(`/grupos/${groupId}`);
        router.refresh();
        return;
      }

      if (!displayName.trim()) {
        setError('Informe seu nome para aparecer no grupo.');
        setLoading(false);
        return;
      }

      const { error: insertError } = await supabase.from('participants').insert({
        group_id: groupId,
        user_id: userId,
        display_name: displayName.trim(),
        gift_hints: giftHints.trim(),
      });

      if (insertError) {
        if (insertError.code === '23505') {
          router.push(`/grupos/${groupId}`);
          router.refresh();
          return;
        }
        if (insertError.code === '42501') {
          setError(
            'As inscrições deste grupo foram encerradas porque o sorteio já foi realizado.',
          );
          setLoading(false);
          return;
        }
        setError('Não foi possível concluir sua inscrição. Tente novamente.');
        setLoading(false);
        return;
      }

      router.push(`/grupos/${groupId}`);
      router.refresh();
    } catch {
      setError('Erro inesperado ao entrar no grupo. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[#e6dfd5] bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-lg font-bold text-[#1f1d1a]">
        {isAuthenticated ? 'Confirmar sua participação' : 'Faça seu cadastro no grupo'}
      </h2>

      {!isAuthenticated && (
        <>
          <div className="grid grid-cols-2 rounded-xl bg-[#faf7f2] p-1">
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                authTab === 'signup'
                  ? 'bg-white text-[#1f1d1a] shadow-sm'
                  : 'text-[#5c554c] hover:text-[#1f1d1a]'
              }`}
            >
              Criar conta
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                authTab === 'login'
                  ? 'bg-white text-[#1f1d1a] shadow-sm'
                  : 'text-[#5c554c] hover:text-[#1f1d1a]'
              }`}
            >
              Já tenho conta
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#1f1d1a]">
                E-mail *
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#1f1d1a]"
              >
                Senha *
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
              />
            </div>
          </div>
        </>
      )}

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
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Como o clube do livro te conhece"
          className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
        />
      </div>

      <div>
        <label htmlFor="giftHints" className="block text-sm font-medium text-[#1f1d1a]">
          Dicas de presente / livros
        </label>
        <textarea
          id="giftHints"
          rows={4}
          value={giftHints}
          onChange={(e) => setGiftHints(e.target.value)}
          placeholder="Ex.: Gosto de ficção científica, mistério e romances contemporâneos. Livros que quero ler: ... Livros que já tenho: ..."
          className="mt-1 w-full rounded-lg border border-[#d6ccc0] px-3.5 py-2.5 text-sm outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
        />
        <p className="mt-1 text-xs text-[#5c554c]">
          Você poderá editar suas dicas enquanto o sorteio não for realizado.
        </p>
      </div>

      {!isAuthenticated && authTab === 'signup' && (
        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#5c554c]">
          <input
            type="checkbox"
            required
            checked={acceptedPrivacy}
            onChange={(e) => setAcceptedPrivacy(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#d6ccc0] accent-[#8b3a3a]"
          />
          <span>
            Li e concordo com a{' '}
            <Link
              href="/privacidade"
              target="_blank"
              className="font-semibold text-[#8b3a3a] hover:underline"
            >
              Política de Privacidade (LGPD)
            </Link>{' '}
            e autorizo o uso do meu e-mail, nome e dicas exclusivamente para participar do
            Amigo Secreto.
          </span>
        </label>
      )}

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
        {loading ? 'Entrando no grupo...' : 'Confirmar participação'}
      </button>
    </form>
  );
}

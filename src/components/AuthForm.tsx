'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { sanitizeNextPath, translateAuthError } from '@/lib/format';

interface AuthFormProps {
  mode: 'login' | 'signup';
  nextPath?: string;
}

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const safeNext = sanitizeNextPath(nextPath, '/grupos');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === 'signup') {
        if (!name.trim()) {
          setError('Informe seu nome.');
          setLoading(false);
          return;
        }
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: name.trim() },
          },
        });
        if (signUpError) {
          setError(translateAuthError(signUpError.message));
          setLoading(false);
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(translateAuthError(signInError.message));
          setLoading(false);
          return;
        }
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Ocorreu um erro inesperado. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#e6dfd5] bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-[#1f1d1a]">
        {mode === 'login' ? 'Entrar na sua conta' : 'Criar conta gratuita'}
      </h1>
      <p className="mt-1.5 text-sm text-[#5c554c]">
        {mode === 'login'
          ? 'Acesse seus grupos do Amigo Secreto e veja seu sorteio.'
          : 'Crie sua conta para organizar ou participar do Amigo Secreto.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === 'signup' && (
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-[#1f1d1a]">
              Nome
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como o clube te conhece"
              className="mt-1 w-full rounded-lg border border-[#d6ccc0] bg-white px-3.5 py-2.5 text-sm text-[#1f1d1a] outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[#1f1d1a]">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            className="mt-1 w-full rounded-lg border border-[#d6ccc0] bg-white px-3.5 py-2.5 text-sm text-[#1f1d1a] outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[#1f1d1a]">
            Senha
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo de 6 caracteres"
            className="mt-1 w-full rounded-lg border border-[#d6ccc0] bg-white px-3.5 py-2.5 text-sm text-[#1f1d1a] outline-none focus:border-[#8b3a3a] focus:ring-2 focus:ring-[#8b3a3a]/20"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#8b3a3a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#702d2d] disabled:opacity-60"
        >
          {loading
            ? 'Aguarde...'
            : mode === 'login'
              ? 'Entrar'
              : 'Criar conta'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#5c554c]">
        {mode === 'login' ? (
          <>
            Ainda não tem conta?{' '}
            <Link
              href={`/cadastro${nextPath ? `?next=${encodeURIComponent(safeNext)}` : ''}`}
              className="font-semibold text-[#8b3a3a] hover:underline"
            >
              Criar conta
            </Link>
          </>
        ) : (
          <>
            Já tem uma conta?{' '}
            <Link
              href={`/login${nextPath ? `?next=${encodeURIComponent(safeNext)}` : ''}`}
              className="font-semibold text-[#8b3a3a] hover:underline"
            >
              Entrar
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

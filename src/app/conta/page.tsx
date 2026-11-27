import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ShieldCheck, User } from 'lucide-react';
import { DeleteAccountButton } from '@/components/DeleteAccountButton';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Minha Conta e Privacidade — Amigo Secreto',
};

export default async function ContaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/conta');
  }

  const [{ count: participantCount }, { count: organizedCount }] = await Promise.all([
    supabase
      .from('participants')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
    supabase
      .from('groups')
      .select('id', { count: 'exact', head: true })
      .eq('organizer_id', user.id),
  ]);

  const displayName =
    typeof user.user_metadata?.display_name === 'string' &&
    user.user_metadata.display_name.trim()
      ? user.user_metadata.display_name.trim()
      : 'Não informado';

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/grupos"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5c554c] hover:text-[#1f1d1a]"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Meus Grupos
      </Link>

      <section className="rounded-2xl border border-[#e6dfd5] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#faf7f2] text-[#8b3a3a]">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1f1d1a]">
              Minha Conta e Privacidade
            </h1>
            <p className="text-xs text-[#5c554c]">
              Consulte ou remova seus dados pessoais (LGPD — Lei nº 13.709/2018)
            </p>
          </div>
        </div>

        <dl className="mt-6 divide-y divide-[#efe9e0] text-sm">
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-[#5c554c]">Nome de exibição</dt>
            <dd className="font-medium text-[#1f1d1a]">{displayName}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-[#5c554c]">E-mail cadastrado</dt>
            <dd className="font-medium text-[#1f1d1a]">{user.email}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-[#5c554c]">Grupos organizados por você</dt>
            <dd className="font-medium text-[#1f1d1a]">{organizedCount ?? 0}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-[#5c554c]">Participações em grupos</dt>
            <dd className="font-medium text-[#1f1d1a]">{participantCount ?? 0}</dd>
          </div>
        </dl>

        <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#faf7f2] p-3.5 text-xs text-[#5c554c]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#2f5241]" />
          <span>
            Leia todos os detalhes sobre como protegemos seus dados na nossa{' '}
            <Link
              href="/privacidade"
              className="font-semibold text-[#8b3a3a] hover:underline"
            >
              Política de Privacidade (LGPD)
            </Link>
            .
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-red-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-[#1f1d1a]">
          Direito à eliminação dos dados
        </h2>
        <p className="mt-1 text-sm text-[#5c554c]">
          Você pode revogar seu consentimento e apagar permanentemente sua conta, suas
          dicas de presente e os grupos que você criou.
        </p>
        <div className="mt-4">
          <DeleteAccountButton />
        </div>
      </section>
    </div>
  );
}

import { redirect } from 'next/navigation';
import { CreateGroupForm } from '@/components/CreateGroupForm';
import { createClient } from '@/lib/supabase/server';

export default async function NovoGrupoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/grupos/novo');
  }

  const defaultDisplayName =
    typeof user.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name
      : '';

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-[#1f1d1a]">Criar Novo Grupo</h1>
      <p className="mt-1 text-sm text-[#5c554c]">
        Configure os detalhes do Amigo Secreto do seu clube do livro. Ao criar, você
        receberá um link de convite para compartilhar com os participantes.
      </p>
      <div className="mt-6">
        <CreateGroupForm defaultDisplayName={defaultDisplayName} />
      </div>
    </div>
  );
}

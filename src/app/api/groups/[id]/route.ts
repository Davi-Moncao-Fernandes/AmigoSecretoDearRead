import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: groupId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Você precisa estar autenticado.' },
      { status: 401 },
    );
  }

  const admin = createAdminClient();

  const { data: group, error: fetchError } = await admin
    .from('groups')
    .select('id, organizer_id')
    .eq('id', groupId)
    .maybeSingle();

  if (fetchError || !group) {
    return NextResponse.json(
      { error: 'Grupo não encontrado.' },
      { status: 404 },
    );
  }

  if (group.organizer_id !== user.id) {
    return NextResponse.json(
      { error: 'Apenas o organizador pode excluir este grupo.' },
      { status: 403 },
    );
  }

  const { error: deleteError } = await admin
    .from('groups')
    .delete()
    .eq('id', groupId);

  if (deleteError) {
    return NextResponse.json(
      { error: 'Não foi possível excluir o grupo. Tente novamente.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}

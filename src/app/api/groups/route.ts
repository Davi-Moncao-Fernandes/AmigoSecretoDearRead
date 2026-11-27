import { NextResponse } from 'next/server';
import { generateInviteCode } from '@/lib/code';
import { createClient } from '@/lib/supabase/server';

interface CreateGroupBody {
  name?: string;
  revealDate?: string;
  suggestedValue?: string;
  rules?: string;
  organizerParticipates?: boolean;
  displayName?: string;
  giftHints?: string;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Você precisa estar autenticado para criar um grupo.' },
      { status: 401 },
    );
  }

  let body: CreateGroupBody;
  try {
    body = (await request.json()) as CreateGroupBody;
  } catch {
    return NextResponse.json({ error: 'Corpo da requisição inválido.' }, { status: 400 });
  }

  const name = body.name?.trim() ?? '';
  const revealDate = body.revealDate?.trim() ?? '';
  const suggestedValue = body.suggestedValue?.trim() ?? '';
  const rules = body.rules?.trim() ?? '';
  const organizerParticipates = Boolean(body.organizerParticipates);
  const displayName = body.displayName?.trim() ?? '';
  const giftHints = body.giftHints?.trim() ?? '';

  if (!name) {
    return NextResponse.json(
      { error: 'Informe o nome do grupo.' },
      { status: 400 },
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(revealDate)) {
    return NextResponse.json(
      { error: 'Informe uma data de revelação válida.' },
      { status: 400 },
    );
  }

  if (organizerParticipates && !displayName) {
    return NextResponse.json(
      { error: 'Informe seu nome de exibição para participar do sorteio.' },
      { status: 400 },
    );
  }

  let createdGroup: { id: string; code: string } | null = null;
  let lastError: string | null = null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateInviteCode(8);
    const { data, error } = await supabase
      .from('groups')
      .insert({
        code,
        name,
        reveal_date: revealDate,
        suggested_value: suggestedValue,
        rules,
        organizer_id: user.id,
      })
      .select('id, code')
      .single();

    if (!error && data) {
      createdGroup = data;
      break;
    }

    if (error?.code === '23505') {
      continue;
    }

    lastError = error?.message ?? 'Erro desconhecido ao criar grupo.';
    break;
  }

  if (!createdGroup) {
    return NextResponse.json(
      { error: lastError ?? 'Não foi possível gerar um código único para o grupo.' },
      { status: 500 },
    );
  }

  if (organizerParticipates) {
    const { error: participantError } = await supabase.from('participants').insert({
      group_id: createdGroup.id,
      user_id: user.id,
      display_name: displayName,
      gift_hints: giftHints,
    });

    if (participantError) {
      await supabase.from('groups').delete().eq('id', createdGroup.id);
      return NextResponse.json(
        { error: 'Não foi possível inscrever você como participante. Tente novamente.' },
        { status: 500 },
      );
    }
  }

  return NextResponse.json(createdGroup, { status: 201 });
}

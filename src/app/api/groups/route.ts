import { NextResponse } from 'next/server';
import { generateInviteCode } from '@/lib/code';
import { createClient } from '@/lib/supabase/server';

interface CreateGroupBody {
  name?: string;
  revealDate?: string;
  revealTime?: string;
  suggestedValue?: string;
  rules?: string;
  organizerParticipates?: boolean;
  displayName?: string;
  giftHints?: string;
}

function validateRevealDateServer(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return 'Informe uma data de revelação válida.';
  }
  const [year, month, day] = value.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return 'Data de revelação inválida.';
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return 'Essa data de revelação não existe no calendário.';
  }

  const todayBR = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
  }).format(new Date());
  const currentYear = Number(todayBR.slice(0, 4));
  const maxYear = currentYear + 5;

  if (value < todayBR) {
    return 'A data da revelação não pode estar no passado.';
  }
  if (year > maxYear) {
    return `Escolha uma data de revelação até o ano de ${maxYear}.`;
  }
  return null;
}

function isValidRevealTime(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) {
    return false;
  }
  const [hour, minute] = value.split(':').map(Number);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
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
  const revealTime = body.revealTime?.trim() ?? '';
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

  const dateError = validateRevealDateServer(revealDate);
  if (dateError) {
    return NextResponse.json({ error: dateError }, { status: 400 });
  }

  if (!isValidRevealTime(revealTime)) {
    return NextResponse.json(
      { error: 'Informe um horário de revelação válido.' },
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
        reveal_time: revealTime,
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

import { NextResponse } from 'next/server';
import { executeGroupDraw, type DrawDataGateway } from '@/lib/draw-service';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type { DrawPair } from '@/types/database';

export async function POST(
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
      { ok: false, error: 'Você precisa estar autenticado.' },
      { status: 401 },
    );
  }

  const admin = createAdminClient();

  const gateway: DrawDataGateway = {
    async getGroup(id: string) {
      const { data, error } = await admin
        .from('groups')
        .select('id, organizer_id, drawn_at')
        .eq('id', id)
        .maybeSingle();

      if (error || !data) {
        return null;
      }
      return data;
    },

    async getParticipants(id: string) {
      const { data, error } = await admin
        .from('participants')
        .select('id, user_id')
        .eq('group_id', id);

      if (error) {
        throw new Error(error.message);
      }
      return data ?? [];
    },

    async getRestrictions(id: string) {
      const { data, error } = await admin
        .from('restrictions')
        .select('giver_id, blocked_receiver_id')
        .eq('group_id', id);

      if (error) {
        throw new Error(error.message);
      }
      return data ?? [];
    },

    async commitDraw(id: string, pairs: DrawPair[]) {
      const { data, error } = await admin.rpc('commit_draw', {
        p_group_id: id,
        p_pairs: pairs,
      });

      if (error) {
        return { drawnAt: null, error: error.message };
      }

      return { drawnAt: String(data), error: null };
    },
  };

  try {
    const result = await executeGroupDraw({
      groupId,
      requesterUserId: user.id,
      gateway,
    });
    return NextResponse.json(result.body, { status: result.status });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Erro interno ao processar o sorteio.' },
      { status: 500 },
    );
  }
}

import { runSecretSantaDraw } from '@/lib/draw';
import type { DrawPair } from '@/types/database';

export interface DrawDataGateway {
  getGroup(groupId: string): Promise<{
    id: string;
    organizer_id: string;
    drawn_at: string | null;
  } | null>;
  getParticipants(groupId: string): Promise<Array<{ id: string; user_id: string }>>;
  getRestrictions(
    groupId: string,
  ): Promise<Array<{ giver_id: string; blocked_receiver_id: string }>>;
  commitDraw(
    groupId: string,
    pairs: DrawPair[],
  ): Promise<{ drawnAt: string | null; error: string | null }>;
}

export type ExecuteDrawResponse = {
  status: number;
  body: { ok: true; drawnAt: string } | { ok: false; error: string };
};

export async function executeGroupDraw(params: {
  groupId: string;
  requesterUserId: string;
  gateway: DrawDataGateway;
}): Promise<ExecuteDrawResponse> {
  const { groupId, requesterUserId, gateway } = params;

  const group = await gateway.getGroup(groupId);
  if (!group) {
    return {
      status: 404,
      body: { ok: false, error: 'Grupo não encontrado.' },
    };
  }

  if (group.organizer_id !== requesterUserId) {
    return {
      status: 403,
      body: { ok: false, error: 'Apenas o organizador pode realizar o sorteio.' },
    };
  }

  if (group.drawn_at) {
    return {
      status: 409,
      body: { ok: false, error: 'Este grupo já foi sorteado.' },
    };
  }

  const [participants, restrictions] = await Promise.all([
    gateway.getParticipants(groupId),
    gateway.getRestrictions(groupId),
  ]);

  const drawResult = runSecretSantaDraw(
    participants.map((p) => ({ id: p.id, userId: p.user_id })),
    restrictions.map((r) => ({
      giverId: r.giver_id,
      blockedReceiverId: r.blocked_receiver_id,
    })),
  );

  if (!drawResult.ok) {
    if (drawResult.reason === 'MIN_PARTICIPANTS') {
      return {
        status: 422,
        body: {
          ok: false,
          error: 'São necessários pelo menos 3 participantes para realizar o sorteio.',
        },
      };
    }
    return {
      status: 422,
      body: {
        ok: false,
        error:
          'Não foi possível realizar o sorteio com as restrições atuais. Remova alguma restrição e tente novamente. Nenhum dado foi alterado.',
      },
    };
  }

  const committed = await gateway.commitDraw(groupId, drawResult.pairs);
  if (committed.error || !committed.drawnAt) {
    const message = committed.error ?? '';
    if (message.includes('ALREADY_DRAWN')) {
      return {
        status: 409,
        body: { ok: false, error: 'Este grupo já foi sorteado.' },
      };
    }
    if (message.includes('MIN_PARTICIPANTS')) {
      return {
        status: 422,
        body: {
          ok: false,
          error: 'São necessários pelo menos 3 participantes para realizar o sorteio.',
        },
      };
    }
    if (message.includes('PAIR_COUNT_MISMATCH')) {
      return {
        status: 409,
        body: {
          ok: false,
          error:
            'A lista de participantes mudou durante o sorteio. Atualize a página e tente novamente.',
        },
      };
    }
    return {
      status: 500,
      body: {
        ok: false,
        error: 'Erro ao salvar o sorteio no banco de dados. Tente novamente.',
      },
    };
  }

  return {
    status: 200,
    body: { ok: true, drawnAt: committed.drawnAt },
  };
}

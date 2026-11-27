import type { DrawPair } from '@/types/database';

export interface DrawParticipant {
  id: string;
  userId: string;
}

export interface DrawRestriction {
  giverId: string;
  blockedReceiverId: string;
}

export type DrawResult =
  | { ok: true; pairs: DrawPair[] }
  | { ok: false; reason: 'MIN_PARTICIPANTS' | 'IMPOSSIBLE' };

const MAX_BACKTRACK_NODES = 200_000;

function shuffleInPlace<T>(items: T[], rng: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

export function runSecretSantaDraw(
  participants: DrawParticipant[],
  restrictions: DrawRestriction[],
  rng: () => number = Math.random,
): DrawResult {
  if (participants.length < 3) {
    return { ok: false, reason: 'MIN_PARTICIPANTS' };
  }

  const blocked = new Set<string>();
  for (const r of restrictions) {
    blocked.add(`${r.giverId}:${r.blockedReceiverId}`);
  }

  const allowedByGiver = new Map<string, string[]>();
  const participantIds = participants.map((p) => p.id);

  for (const giver of participants) {
    const candidates = participantIds.filter(
      (receiverId) =>
        receiverId !== giver.id && !blocked.has(`${giver.id}:${receiverId}`),
    );
    if (candidates.length === 0) {
      return { ok: false, reason: 'IMPOSSIBLE' };
    }
    allowedByGiver.set(giver.id, candidates);
  }

  // Also verify every participant can be received by at least one giver
  for (const receiver of participants) {
    const canBeReceived = participants.some(
      (giver) =>
        giver.id !== receiver.id && !blocked.has(`${giver.id}:${receiver.id}`),
    );
    if (!canBeReceived) {
      return { ok: false, reason: 'IMPOSSIBLE' };
    }
  }

  const assignment = new Map<string, string>();
  const usedReceivers = new Set<string>();
  const remainingGivers = new Set<string>(participantIds);
  let visitedNodes = 0;

  function backtrack(): boolean {
    if (remainingGivers.size === 0) {
      return true;
    }

    visitedNodes += 1;
    if (visitedNodes > MAX_BACKTRACK_NODES) {
      return false;
    }

    // MRV (Minimum Remaining Values): pick the unassigned giver with fewest valid receivers
    let bestGiver: string | null = null;
    let bestCandidates: string[] = [];
    let bestCount = Number.POSITIVE_INFINITY;

    for (const giverId of remainingGivers) {
      const candidates = (allowedByGiver.get(giverId) ?? []).filter(
        (receiverId) => !usedReceivers.has(receiverId),
      );
      if (candidates.length === 0) {
        return false;
      }
      if (candidates.length < bestCount) {
        bestCount = candidates.length;
        bestGiver = giverId;
        bestCandidates = candidates;
        if (bestCount === 1) {
          break;
        }
      }
    }

    if (!bestGiver) {
      return false;
    }

    shuffleInPlace(bestCandidates, rng);
    remainingGivers.delete(bestGiver);

    for (const receiverId of bestCandidates) {
      assignment.set(bestGiver, receiverId);
      usedReceivers.add(receiverId);

      if (backtrack()) {
        return true;
      }

      assignment.delete(bestGiver);
      usedReceivers.delete(receiverId);
    }

    remainingGivers.add(bestGiver);
    return false;
  }

  if (!backtrack()) {
    return { ok: false, reason: 'IMPOSSIBLE' };
  }

  const pairs: DrawPair[] = participants.map((giver) => ({
    giver_id: giver.id,
    giver_user_id: giver.userId,
    receiver_id: assignment.get(giver.id)!,
  }));

  return { ok: true, pairs };
}

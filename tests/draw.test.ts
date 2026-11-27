import { describe, expect, it } from 'vitest';
import { runSecretSantaDraw } from '@/lib/draw';
import { generateInviteCode } from '@/lib/code';

const makeParticipants = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, userId: `u${i + 1}` }));

describe('runSecretSantaDraw', () => {
  it('rejects fewer than 3 participants', () => {
    expect(runSecretSantaDraw(makeParticipants(2), [])).toEqual({
      ok: false,
      reason: 'MIN_PARTICIPANTS',
    });
  });

  it('produces a valid bijection with no self-matches or repeats across 100 runs', () => {
    const participants = makeParticipants(12);
    const restrictions = [
      { giverId: 'p1', blockedReceiverId: 'p2' },
      { giverId: 'p2', blockedReceiverId: 'p1' },
      { giverId: 'p3', blockedReceiverId: 'p4' },
    ];

    for (let i = 0; i < 100; i++) {
      const result = runSecretSantaDraw(participants, restrictions);
      expect(result.ok).toBe(true);
      if (!result.ok) continue;

      expect(result.pairs).toHaveLength(12);
      const givers = new Set(result.pairs.map((p) => p.giver_id));
      const receivers = new Set(result.pairs.map((p) => p.receiver_id));
      expect(givers.size).toBe(12);
      expect(receivers.size).toBe(12);

      for (const pair of result.pairs) {
        expect(pair.giver_id).not.toBe(pair.receiver_id);
        expect(
          restrictions.some(
            (r) => r.giverId === pair.giver_id && r.blockedReceiverId === pair.receiver_id,
          ),
        ).toBe(false);
      }
    }
  });

  it('returns IMPOSSIBLE when restrictions leave no valid assignment', () => {
    const participants = makeParticipants(3);
    const restrictions = [
      { giverId: 'p1', blockedReceiverId: 'p2' },
      { giverId: 'p1', blockedReceiverId: 'p3' },
    ];
    expect(runSecretSantaDraw(participants, restrictions)).toEqual({
      ok: false,
      reason: 'IMPOSSIBLE',
    });
  });

  it('solves tightly constrained unilateral graph where only one cycle exists', () => {
    const participants = makeParticipants(3);
    const result = runSecretSantaDraw(participants, [
      { giverId: 'p1', blockedReceiverId: 'p3' },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.pairs).toEqual(
        expect.arrayContaining([
          { giver_id: 'p1', giver_user_id: 'u1', receiver_id: 'p2' },
          { giver_id: 'p2', giver_user_id: 'u2', receiver_id: 'p3' },
          { giver_id: 'p3', giver_user_id: 'u3', receiver_id: 'p1' },
        ]),
      );
    }
  });
});

describe('generateInviteCode', () => {
  it('generates 8-char unambiguous uppercase alphanumeric code', () => {
    const code = generateInviteCode();
    expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  });
});

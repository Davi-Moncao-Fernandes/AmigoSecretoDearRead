import { describe, expect, it, vi } from 'vitest';
import { executeGroupDraw, type DrawDataGateway } from '@/lib/draw-service';
import type { DrawPair } from '@/types/database';

function makeGateway(overrides: Partial<DrawDataGateway> = {}): DrawDataGateway {
  return {
    getGroup: vi.fn().mockResolvedValue({
      id: 'g1',
      organizer_id: 'org-1',
      drawn_at: null,
    }),
    getParticipants: vi.fn().mockResolvedValue([
      { id: 'p1', user_id: 'u1' },
      { id: 'p2', user_id: 'u2' },
      { id: 'p3', user_id: 'u3' },
      { id: 'p4', user_id: 'u4' },
    ]),
    getRestrictions: vi.fn().mockResolvedValue([]),
    commitDraw: vi.fn().mockResolvedValue({
      drawnAt: '2026-11-27T15:00:00.000Z',
      error: null,
    }),
    ...overrides,
  };
}

describe('executeGroupDraw', () => {
  it('returns 404 when group does not exist', async () => {
    const gateway = makeGateway({ getGroup: vi.fn().mockResolvedValue(null) });
    const res = await executeGroupDraw({
      groupId: 'missing',
      requesterUserId: 'org-1',
      gateway,
    });
    expect(res.status).toBe(404);
    expect(gateway.commitDraw).not.toHaveBeenCalled();
  });

  it('returns 403 when requester is not the group organizer', async () => {
    const gateway = makeGateway();
    const res = await executeGroupDraw({
      groupId: 'g1',
      requesterUserId: 'other-user',
      gateway,
    });
    expect(res.status).toBe(403);
    expect(gateway.commitDraw).not.toHaveBeenCalled();
  });

  it('returns 409 when group has already been drawn', async () => {
    const gateway = makeGateway({
      getGroup: vi.fn().mockResolvedValue({
        id: 'g1',
        organizer_id: 'org-1',
        drawn_at: '2026-11-26T12:00:00.000Z',
      }),
    });
    const res = await executeGroupDraw({
      groupId: 'g1',
      requesterUserId: 'org-1',
      gateway,
    });
    expect(res.status).toBe(409);
    expect(gateway.commitDraw).not.toHaveBeenCalled();
  });

  it('returns 422 when there are fewer than 3 participants', async () => {
    const gateway = makeGateway({
      getParticipants: vi.fn().mockResolvedValue([
        { id: 'p1', user_id: 'u1' },
        { id: 'p2', user_id: 'u2' },
      ]),
    });
    const res = await executeGroupDraw({
      groupId: 'g1',
      requesterUserId: 'org-1',
      gateway,
    });
    expect(res.status).toBe(422);
    expect(gateway.commitDraw).not.toHaveBeenCalled();
  });

  it('returns 422 without touching DB when restrictions make draw impossible', async () => {
    const gateway = makeGateway({
      getParticipants: vi.fn().mockResolvedValue([
        { id: 'p1', user_id: 'u1' },
        { id: 'p2', user_id: 'u2' },
        { id: 'p3', user_id: 'u3' },
      ]),
      getRestrictions: vi.fn().mockResolvedValue([
        { giver_id: 'p1', blocked_receiver_id: 'p2' },
        { giver_id: 'p1', blocked_receiver_id: 'p3' },
      ]),
    });
    const res = await executeGroupDraw({
      groupId: 'g1',
      requesterUserId: 'org-1',
      gateway,
    });
    expect(res.status).toBe(422);
    expect(gateway.commitDraw).not.toHaveBeenCalled();
  });

  it('commits valid pairs and NEVER leaks pairs in response body', async () => {
    const commitDraw = vi.fn().mockResolvedValue({
      drawnAt: '2026-11-27T15:00:00.000Z',
      error: null,
    });
    const gateway = makeGateway({ commitDraw });

    const res = await executeGroupDraw({
      groupId: 'g1',
      requesterUserId: 'org-1',
      gateway,
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, drawnAt: '2026-11-27T15:00:00.000Z' });
    expect('pairs' in res.body).toBe(false);
    expect('matches' in res.body).toBe(false);

    expect(commitDraw).toHaveBeenCalledTimes(1);
    const [, committedPairs] = commitDraw.mock.calls[0] as [string, DrawPair[]];
    expect(committedPairs).toHaveLength(4);
    expect(new Set(committedPairs.map((p) => p.giver_id)).size).toBe(4);
    expect(new Set(committedPairs.map((p) => p.receiver_id)).size).toBe(4);
  });

  it('returns 409 when commit_draw detects a concurrent already-drawn race', async () => {
    const gateway = makeGateway({
      commitDraw: vi.fn().mockResolvedValue({
        drawnAt: null,
        error: 'ALREADY_DRAWN',
      }),
    });
    const res = await executeGroupDraw({
      groupId: 'g1',
      requesterUserId: 'org-1',
      gateway,
    });
    expect(res.status).toBe(409);
  });
});

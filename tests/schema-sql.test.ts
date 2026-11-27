import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('supabase/schema.sql and .env.example', () => {
  const sql = readFileSync(resolve(process.cwd(), 'supabase/schema.sql'), 'utf8');
  const envExample = readFileSync(resolve(process.cwd(), '.env.example'), 'utf8');

  it('defines all four tables with required uniqueness and check constraints', () => {
    expect(sql).toMatch(/create table\s+public\.groups/i);
    expect(sql).toMatch(/create table\s+public\.participants/i);
    expect(sql).toMatch(/create table\s+public\.restrictions/i);
    expect(sql).toMatch(/create table\s+public\.matches/i);
    expect(sql).toMatch(/unique\s*\(\s*group_id\s*,\s*giver_id\s*\)/i);
    expect(sql).toMatch(/unique\s*\(\s*group_id\s*,\s*receiver_id\s*\)/i);
    expect(sql).toMatch(/check\s*\(\s*giver_id\s*<>\s*receiver_id\s*\)/i);
    expect(sql).toMatch(/unique\s*\(\s*group_id\s*,\s*user_id\s*\)/i);
  });

  it('enforces strict RLS on matches and atomic locking in commit_draw', () => {
    expect(sql).toMatch(/alter table\s+public\.matches\s+enable row level security/i);
    expect(sql).toMatch(/auth\.uid\(\)\s*=\s*giver_user_id/i);
    expect(sql).not.toMatch(/for\s+(insert|update|delete)\s+on\s+public\.matches/i);
    expect(sql).toMatch(/create or replace function\s+public\.commit_draw/i);
    expect(sql).toMatch(/for update/i);
    expect(sql).toMatch(/revoke all on function\s+public\.commit_draw/i);
    expect(sql).toMatch(/grant execute on function\s+public\.commit_draw.*to\s+service_role/i);
    expect(sql).toMatch(/is_group_open/i);
  });

  it('includes the three required environment variables in .env.example', () => {
    expect(envExample).toContain('NEXT_PUBLIC_SUPABASE_URL=');
    expect(envExample).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY=');
    expect(envExample).toContain('SUPABASE_SERVICE_ROLE_KEY=');
  });
});

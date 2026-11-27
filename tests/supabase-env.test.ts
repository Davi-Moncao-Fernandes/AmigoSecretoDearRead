import { afterEach, describe, expect, it } from 'vitest';
import { getAdminSupabaseEnv, getPublicSupabaseEnv } from '@/lib/supabase/env';

describe('Supabase environment helpers', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('throws a clear error when NEXT_PUBLIC_SUPABASE_URL is missing', () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    expect(() => getPublicSupabaseEnv()).toThrow('NEXT_PUBLIC_SUPABASE_URL');
  });

  it('throws a clear error when NEXT_PUBLIC_SUPABASE_ANON_KEY is missing', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    expect(() => getPublicSupabaseEnv()).toThrow('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  });

  it('throws a clear error when SUPABASE_SERVICE_ROLE_KEY is missing', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(() => getAdminSupabaseEnv()).toThrow('SUPABASE_SERVICE_ROLE_KEY');
  });

  it('returns configured public and admin environment values', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key';

    expect(getPublicSupabaseEnv()).toEqual({
      url: 'https://example.supabase.co',
      anonKey: 'anon-key',
    });
    expect(getAdminSupabaseEnv()).toEqual({
      url: 'https://example.supabase.co',
      serviceRoleKey: 'service-role-key',
    });
  });
});

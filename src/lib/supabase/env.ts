export function getPublicSupabaseEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error('Variável de ambiente NEXT_PUBLIC_SUPABASE_URL não configurada.');
  }
  if (!anonKey) {
    throw new Error('Variável de ambiente NEXT_PUBLIC_SUPABASE_ANON_KEY não configurada.');
  }

  return { url, anonKey };
}

export function getAdminSupabaseEnv(): { url: string; serviceRoleKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error('Variável de ambiente NEXT_PUBLIC_SUPABASE_URL não configurada.');
  }
  if (!serviceRoleKey) {
    throw new Error('Variável de ambiente SUPABASE_SERVICE_ROLE_KEY não configurada.');
  }

  return { url, serviceRoleKey };
}

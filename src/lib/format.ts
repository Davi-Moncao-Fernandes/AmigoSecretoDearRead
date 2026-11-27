export function formatDateBR(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}/${month}/${year}`;
}

export function formatDateTimeBR(isoDate: string, revealTime?: string | null): string {
  const date = formatDateBR(isoDate);
  const time = revealTime?.trim();
  if (!time) {
    return date;
  }
  return `${date} às ${time}`;
}

export function sanitizeNextPath(next: string | null | undefined, fallback = '/grupos'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) {
    return fallback;
  }
  return next;
}

export function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Este e-mail já está cadastrado. Use a aba "Já tenho conta" para entrar.';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (lower.includes('email rate limit') || lower.includes('rate limit')) {
    return 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirme seu e-mail ou peça ao organizador para desativar a confirmação de e-mail no Supabase.';
  }
  return message;
}

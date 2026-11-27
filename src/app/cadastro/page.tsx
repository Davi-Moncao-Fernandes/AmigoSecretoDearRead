import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/AuthForm';
import { sanitizeNextPath } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';

export default async function CadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(sanitizeNextPath(next, '/grupos'));
  }

  return (
    <div className="py-6">
      <AuthForm mode="signup" nextPath={next} />
    </div>
  );
}

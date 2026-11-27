'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Link2 } from 'lucide-react';

interface CopyInviteLinkProps {
  code: string;
}

export function CopyInviteLink({ code }: CopyInviteLinkProps) {
  const [inviteUrl, setInviteUrl] = useState(`/entrar/${code}`);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInviteUrl(`${window.location.origin}/entrar/${code}`);
  }, [code]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#e6dfd5] bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-semibold text-[#1f1d1a]">
        <Link2 className="h-4 w-4 text-[#8b3a3a]" />
        Link de convite do grupo
      </div>
      <p className="mt-1 text-xs text-[#5c554c]">
        Envie este link para os membros do clube do livro se cadastrarem sozinhos.
      </p>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          readOnly
          value={inviteUrl}
          onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-lg border border-[#d6ccc0] bg-[#faf7f2] px-3 py-2 text-sm text-[#1f1d1a]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#8b3a3a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#702d2d]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Link copiado!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copiar link
            </>
          )}
        </button>
      </div>
    </div>
  );
}

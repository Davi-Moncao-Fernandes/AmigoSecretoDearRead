import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Política de Privacidade (LGPD) — Amigo Secreto',
};

export default function PrivacidadePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5c554c] hover:text-[#1f1d1a]"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao início
      </Link>

      <article className="space-y-6 rounded-2xl border border-[#e6dfd5] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#faf7f2] text-[#2f5241]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1f1d1a]">
              Política de Privacidade (LGPD)
            </h1>
            <p className="text-xs text-[#5c554c]">
              Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)
            </p>
          </div>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-[#5c554c]">
          <h2 className="text-base font-semibold text-[#1f1d1a]">
            1. Quais dados coletamos (Minimização de Dados)
          </h2>
          <p>
            Coletamos apenas os dados estritamente necessários para o funcionamento do
            Amigo Secreto do clube do livro:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>E-mail e senha:</strong> usados exclusivamente para autenticação na
              sua conta. A senha é armazenada de forma criptografada (hash) e nunca fica
              visível em texto puro.
            </li>
            <li>
              <strong>Nome de exibição:</strong> mostrado aos participantes do grupo para
              identificação no sorteio.
            </li>
            <li>
              <strong>Dicas de presente / livros:</strong> preenchidas voluntariamente por
              você para ajudar quem te tirou a escolher o presente.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#5c554c]">
          <h2 className="text-base font-semibold text-[#1f1d1a]">
            2. Finalidade e compartilhamento
          </h2>
          <p>
            Seus dados são utilizados <strong>exclusivamente</strong> para gerenciar sua
            participação nos grupos de Amigo Secreto, realizar o sorteio e exibir o
            resultado individual. Não vendemos, não alugamos e não compartilhamos seus
            dados para fins publicitários ou de marketing.
          </p>
          <p>
            A aplicação utiliza infraestrutura de nuvem da <strong>Vercel</strong>{' '}
            (hospedagem) e do <strong>Supabase</strong> (banco de dados PostgreSQL e
            autenticação) como operadores técnicos para manter o site no ar com
            criptografia HTTPS e controle de acesso em nível de linha (Row Level Security).
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#5c554c]">
          <h2 className="text-base font-semibold text-[#1f1d1a]">
            3. Sigilo do sorteio e segurança
          </h2>
          <p>
            Os pares sorteados são protegidos por regras de segurança diretamente no banco
            de dados (RLS): cada usuário autenticado tem permissão de leitura apenas sobre
            quem ele mesmo tirou. Nem o organizador consegue visualizar os pares pela
            interface do site.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#5c554c]">
          <h2 className="text-base font-semibold text-[#1f1d1a]">
            4. Cookies
          </h2>
          <p>
            Este site utiliza <strong>apenas cookies estritamente necessários</strong> para
            manter sua sessão autenticada. Não utilizamos cookies de rastreamento,
            anúncios ou analytics de terceiros.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#5c554c]">
          <h2 className="text-base font-semibold text-[#1f1d1a]">
            5. Seus direitos como titular (Art. 18 da LGPD)
          </h2>
          <p>A qualquer momento você pode:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Acessar e corrigir dados:</strong> visualizar seus dados em{' '}
              <Link href="/conta" className="font-semibold text-[#8b3a3a] hover:underline">
                Minha Conta
              </Link>{' '}
              e editar suas dicas de presente antes do sorteio.
            </li>
            <li>
              <strong>Excluir seus dados e revogar o consentimento:</strong> você pode
              excluir sua conta permanentemente na página{' '}
              <Link href="/conta" className="font-semibold text-[#8b3a3a] hover:underline">
                Minha Conta
              </Link>
              , removendo seu cadastro, participações, dicas e grupos criados por você de
              forma definitiva.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#5c554c]">
          <h2 className="text-base font-semibold text-[#1f1d1a]">
            6. Retenção dos dados
          </h2>
          <p>
            Os dados permanecem armazenados apenas enquanto o grupo ou sua conta estiverem
            ativos. Ao excluir um grupo (pelo organizador) ou excluir sua conta (pelo
            próprio titular), os registros associados são apagados imediatamente do banco
            de dados.
          </p>
        </section>
      </article>
    </div>
  );
}
